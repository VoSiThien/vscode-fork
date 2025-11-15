/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { Registry } from '../../../../platform/registry/common/platform.js';
import { IEditorPaneRegistry, EditorPaneDescriptor } from '../../editor.js';
import { EditorExtensions } from '../../../common/editor.js';
import { AIEditor } from './aiEditor.js';
import { AIEditorInput } from './aiEditorInput.js';
import { SyncDescriptor } from '../../../../platform/instantiation/common/descriptors.js';
import { CommandsRegistry } from '../../../../platform/commands/common/commands.js';
import { MenuRegistry, MenuId } from '../../../../platform/actions/common/actions.js';
import { IEditorService } from '../../../services/editor/common/editorService.js';
import { localize } from '../../../../nls.js';

// Register the AIEditor pane
Registry.as<IEditorPaneRegistry>(EditorExtensions.EditorPane).registerEditorPane(
	EditorPaneDescriptor.create(
		AIEditor,
		'ai.editor',
		localize('aiEditor', 'AI Assistant')
	),
	[
		new SyncDescriptor(AIEditorInput)
	]
);

// Register command to open AI Editor
CommandsRegistry.registerCommand('aiEditor.open', async (accessor) => {
	const editorService = accessor.get(IEditorService);

	const input = new AIEditorInput();

	await editorService.openEditor(input, { pinned: true });
});

// Add to Command Palette so users can find it by name
MenuRegistry.appendMenuItem(MenuId.CommandPalette, { command: { id: 'aiEditor.open', title: localize('aiEditor.openTitle', 'Open AI Assistant') } });
