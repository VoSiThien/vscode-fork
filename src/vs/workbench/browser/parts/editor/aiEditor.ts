/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { EditorPane } from './editorPane.js';
import { EditorInput } from '../../../common/editor/editorInput.js';
import { CancellationToken } from '../../../../base/common/cancellation.js';
import { ITelemetryService } from '../../../../platform/telemetry/common/telemetry.js';
import { IThemeService } from '../../../../platform/theme/common/themeService.js';
import { IStorageService } from '../../../../platform/storage/common/storage.js';
import { IEditorGroup } from '../../../services/editor/common/editorGroupsService.js';
import { IEditorOptions } from '../../../../platform/editor/common/editor.js';
import { IEditorOpenContext } from '../../../common/editor.js';
import { $, append } from '../../../../base/browser/dom.js';
import { isWeb } from '../../../../base/common/platform.js';
import './media/aiEditor.css';

/**
 * AI Editor: A custom editor combining an embedded browser and LLM chatbox
 */
export class AIEditor extends EditorPane {
	constructor(
		group: IEditorGroup,
		@ITelemetryService telemetryService: ITelemetryService,
		@IThemeService themeService: IThemeService,
		@IStorageService storageService: IStorageService
	) {
		super('ai.editor', group, telemetryService, themeService, storageService);
	}

	private container: HTMLElement | undefined;
	private browserComponent: HTMLElement | undefined;
	private chatComponent: HTMLElement | undefined;
	private iframeElement: HTMLIFrameElement | undefined;
	private apiKeyInput: HTMLInputElement | undefined;
	private chatMessages: HTMLElement | undefined;
	private userInput: HTMLInputElement | undefined;
	private electronWebview: any | undefined;

	protected createEditor(parent: HTMLElement): void {
		this.container = append(parent, $('.ai-editor-root'));

		// Left: Browser component (80% width)
		this.browserComponent = append(this.container, $('.ai-editor-browser'));
		this.createBrowserComponent(this.browserComponent);

		// Right: Chat component (20% width)
		this.chatComponent = append(this.container, $('.ai-editor-chat'));
		this.createChatComponent(this.chatComponent);
	}

	private createBrowserComponent(container: HTMLElement): void {
		const header = append(container, $('.browser-header'));

		// URL input
		const urlInputLabel = append(header, $('label.url-label'));
		urlInputLabel.textContent = 'Website URL:';

		const urlInput = append(header, $('input.url-input', {
			type: 'text',
			placeholder: 'e.g., https://example.com',
			value: 'https://example.com'
		})) as HTMLInputElement;

		const loadButton = append(header, $('button.load-button'));
		loadButton.textContent = 'Load';

		loadButton.addEventListener('click', () => {
			const url = urlInput.value.trim();
			if (url) {
				this.loadWebsiteInIframe(url);
			}
		});

		urlInput.addEventListener('keydown', (e) => {
			if (e.key === 'Enter') {
				const url = urlInput.value.trim();
				if (url) {
					this.loadWebsiteInIframe(url);
				}
			}
		});

		// Iframe container
		const iframeContainer = append(container, $('.browser-content'));

		if (isWeb) {
			this.iframeElement = append(iframeContainer, $('iframe.website-iframe', {
				sandbox: 'allow-same-origin allow-scripts allow-popups allow-forms allow-modals allow-top-navigation allow-top-navigation-by-user-activation allow-presentation',
				src: 'about:blank'
			})) as HTMLIFrameElement;
		} else {
			const webview = append(iframeContainer, $('webview.electron-webview', {
				src: 'https://example.com',
				style: 'width:100%; height:100%; border:none;',
				allowpopups: 'true',
			})) as any;

			// Tùy chọn bảo mật (cho phép navigation)
			webview.setAttribute('webpreferences', 'contextIsolation=yes, sandbox=yes');

			this.electronWebview = webview;
		}

		// Initial load
		this.loadWebsiteInIframe('https://example.com');
	}

	private loadWebsiteInIframe(url: string): void {
		// Validate and normalize URL
		let finalUrl = url;
		if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
			finalUrl = 'https://' + finalUrl;
		}

		if (isWeb && this.iframeElement) {
			// Clear any previous error message safely (compatible with CSP)
			if (this.iframeElement.contentDocument) {
				const body = this.iframeElement.contentDocument.body;
				while (body.firstChild) {
					body.removeChild(body.firstChild);
				}
			}

			// Load the URL
			this.iframeElement.src = finalUrl;

			// Set up error handling
			this.iframeElement.onerror = () => {
				// Display error message inside iframe safely
			};

			// Also listen for load event to clear error state
			this.iframeElement.onload = () => {
				// Success - page loaded
			};
		} else if (this.electronWebview) {
			// Load the URL in Electron webview
			this.electronWebview.setAttribute('src', finalUrl);
		}
	}

	private createChatComponent(container: HTMLElement): void {
		// Header: API Key input
		const apiKeySection = append(container, $('.api-key-section'));

		const apiKeyLabel = append(apiKeySection, $('label.api-key-label'));
		apiKeyLabel.textContent = 'LLM API Key:';

		this.apiKeyInput = append(apiKeySection, $('input.api-key-input', {
			type: 'password',
			placeholder: 'Enter your API key'
		})) as HTMLInputElement;

		// Chat messages display
		this.chatMessages = append(container, $('.chat-messages'));

		// User input section
		const inputSection = append(container, $('.chat-input-section'));

		this.userInput = append(inputSection, $('textarea.chat-input', {
			placeholder: 'Ask a question about the website...',
			rows: '3'
		})) as HTMLInputElement;

		const sendButton = append(inputSection, $('button.send-button'));
		sendButton.textContent = 'Send';

		sendButton.addEventListener('click', () => {
			this.sendChatMessage();
		});

		this.userInput.addEventListener('keydown', (e) => {
			// Ctrl/Cmd + Enter to send
			if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
				this.sendChatMessage();
			}
		});
	}

	private async sendChatMessage(): Promise<void> {
		if (!this.userInput) {
			return;
		}

		const message = (this.userInput as unknown as HTMLTextAreaElement).value.trim();
		if (!message) {
			return;
		}

		const apiKey = this.apiKeyInput?.value.trim();
		if (!apiKey) {
			this.appendChatMessage('system', 'Please enter an API key first.');
			return;
		}

		// Add user message to chat
		this.appendChatMessage('user', message);

		// Clear input
		(this.userInput as unknown as HTMLTextAreaElement).value = '';

		// Get website content (handles web iframe and Electron webview)
		let websiteContent = await this.getWebsiteText();
		console.log(websiteContent);

		let thinkingMsg = null;
		// Call LLM API
		try {
			thinkingMsg = this.appendChatMessage('system', 'Thinking...');
			const response = await this.callLLMAPI(apiKey, message, websiteContent);

			this.appendChatMessage('assistant', response);
		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : String(error);
			this.appendChatMessage('error', `Error: ${errorMessage}`);
		}

		if (thinkingMsg) {
			thinkingMsg.remove();
		}
	}

	/**
	 * Retrieve visible webpage text from the embedded viewer.
	 * - For web (iframe) we try to read contentDocument (only works same-origin)
	 * - For Electron we call executeJavaScript on the <webview> to get document.body.innerText
	 */
	private async getWebsiteText(): Promise<string> {
		// Web iframe path
		if (isWeb && this.iframeElement) {
			try {
				if (this.iframeElement.contentDocument && this.iframeElement.contentDocument.body) {
					const txt = this.iframeElement.contentDocument.body.innerText || '';
					return txt.substring(0, 5000);
				}
			} catch (e) {
				// Cross-origin or sandbox blocked
				return '[Website content not accessible due to cross-origin/sandbox restrictions]';
			}
			return '[Website content not accessible]';
		}

		// Electron webview path
		if (this.electronWebview) {
			// executeJavaScript returns a Promise
			try {
				// Ensure DOM is ready; dom-ready event may have already fired but executeJavaScript still works
				const exec = (code: string) => {
					try {
						return this.electronWebview.executeJavaScript(code);
					} catch (e) {
						// Some environments expose executeJavaScript on the webview element instance
						if (typeof (this.electronWebview as any).getWebContentsId === 'function' && typeof (this.electronWebview as any).executeJavaScript === 'function') {
							return (this.electronWebview as any).executeJavaScript(code);
						}
						return Promise.reject(e);
					}
				};

				// Try to read innerText
				const code = `(() => { try { return document.body ? document.body.innerText : document.documentElement.innerText; } catch (e) { return '[error]'; } })()`;
				const res = await exec(code);
				if (typeof res === 'string') {
					return res.substring(0, 5000);
				}
				return '[No textual content found]';
			} catch (e) {
				return '[Website content not accessible from Electron webview]';
			}
		}

		return '[No viewer available]';
	}

	private async callLLMAPI(apiKey: string, question: string, websiteContent: string): Promise<string> {
		// Using OpenAI API as example. Adapt based on your LLM provider.
		const apiEndpoint = 'https://api.openai.com/v1/chat/completions';

		const payload = {
			model: 'gpt-3.5-turbo',
			messages: [
				{
					role: 'system',
					content: 'You are a helpful assistant. Answer questions about the provided website content concisely.'
				},
				{
					role: 'user',
					content: `Website content:\n\n${websiteContent}\n\nQuestion: ${question}`
				}
			],
			temperature: 0.7,
			max_tokens: 500
		};

		const response = await fetch(apiEndpoint, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${apiKey}`
			},
			body: JSON.stringify(payload)
		});

		if (!response.ok) {
			const errorData = await response.json();
			throw new Error(errorData.error?.message || `API error: ${response.status}`);
		}

		const data = await response.json();
		return data.choices?.[0]?.message?.content || 'No response from API';
	}

	private appendChatMessage(role: string, content: string): HTMLElement | null {
		if (!this.chatMessages) {
			return null;
		}

		const messageDiv = append(this.chatMessages, $(`div.chat-message.chat-message-${role}`));

		if (role === 'system') {
			const spinner = append(messageDiv, $('div.spinner'));
			messageDiv.append(spinner);
		}

		const messageText = append(messageDiv, $('div.message-text'));

		messageText.textContent = content;

		return messageDiv;
	}

	override async setInput(input: EditorInput, options: IEditorOptions | undefined, context: IEditorOpenContext, token: CancellationToken): Promise<void> {
		await super.setInput(input, options, context, token);
	}

	override layout(): void {
		// Handle layout changes
	}

	override focus(): void {
		this.userInput?.focus();
	}

	override clearInput(): void {
		super.clearInput();
	}

	override dispose(): void {
		super.dispose();
	}
}
