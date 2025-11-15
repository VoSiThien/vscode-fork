/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { EditorInput } from '../../../common/editor/editorInput.js';
import { URI } from '../../../../base/common/uri.js';

export class AIEditorInput extends EditorInput {

	static readonly typeId = 'ai.editor.input';

	constructor() {
		super();
	}

	override get typeId(): string {
		return AIEditorInput.typeId;
	}

	override getName(): string {
		return 'AI Assistant';
	}

	override getDescription(): string {
		return 'Browser + LLM Chat';
	}

	override matches(other: EditorInput): boolean {
		return other instanceof AIEditorInput;
	}

	override get resource(): URI | undefined {
		return undefined;
	}
}
