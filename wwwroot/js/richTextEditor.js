let editorModulePromise;

function ensureEditorStyles() {
    const existingStyles = [...document.querySelectorAll('link[rel="stylesheet"]')]
        .some(link => link.href.includes('/Common/ckeditor5/ckeditor5.css'));
    if (existingStyles)
        return Promise.resolve();

    return new Promise(resolve => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = '/Common/ckeditor5/ckeditor5.css';
        link.onload = resolve;
        link.onerror = resolve;
        document.head.appendChild(link);
    });
}

document.querySelectorAll('textarea[data-rich-text-editor="true"]').forEach(element => {
    let initialization;
    element.addEventListener('focus', () => {
        if (initialization)
            return;

        initialization = Promise.all([
            editorModulePromise ??= import('ckeditor5').catch(error => {
                editorModulePromise = undefined;
                throw error;
            }),
            ensureEditorStyles()
        ]).then(([editorModule]) => editorModule.ClassicEditor.create(element, {
            licenseKey: '',
            plugins: [
                editorModule.Essentials,
                editorModule.Paragraph,
                editorModule.Bold,
                editorModule.Italic,
                editorModule.Font,
                editorModule.Heading,
                editorModule.Link,
                editorModule.List,
                editorModule.Alignment
            ],
            toolbar: [
                'heading', '|', 'bold', 'italic', 'fontSize', 'fontColor', 'fontBackgroundColor', '|',
                'link', 'bulletedList', 'numberedList', '|',
                'alignment:left', 'alignment:center', 'alignment:right', 'alignment:justify'
            ],
            language: 'fa',
            ui: { language: 'fa' },
            contentLanguage: 'fa',
            alignment: { options: ['left', 'right', 'center', 'justify'] }
        })).catch(error => {
            initialization = undefined;
            console.error('Error initializing the editor:', error);
        });
    });
});
