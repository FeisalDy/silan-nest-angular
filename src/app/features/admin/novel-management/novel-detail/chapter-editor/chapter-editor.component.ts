import { Component, OnDestroy, OnInit, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { TiptapEditorDirective } from 'ngx-tiptap';
@Component({
    selector: 'app-chapter-editor',
    imports: [FormsModule, TiptapEditorDirective],
    templateUrl: './chapter-editor.component.html',
    styleUrl: './chapter-editor.component.scss',
})
export class ChapterEditorComponent {
    readonly content = input<string>('');
    readonly contentChange = output<string>();

    editor!: Editor;

    ngOnInit(): void {
        this.editor = new Editor({
            extensions: [StarterKit],
            content: this.content(),
        });
    }

    ngOnDestroy(): void {
        this.editor.destroy();
    }
}
