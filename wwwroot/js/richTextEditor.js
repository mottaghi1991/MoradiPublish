import {
    ClassicEditor,
    Essentials,
    Paragraph,
    Bold,
    Italic,
    Font,
    Heading,
    Link,
    List,
    Alignment
} from 'ckeditor5';

document.querySelectorAll('textarea[data-rich-text-editor="true"]').forEach(element => {
    ClassicEditor.create(element, {
        licenseKey: '',
        plugins: [Essentials, Paragraph, Bold, Italic, Font, Heading, Link, List, Alignment],
        toolbar: [
            'heading', '|', 'bold', 'italic', 'fontSize', 'fontColor', 'fontBackgroundColor', '|',
            'link', 'bulletedList', 'numberedList', '|',
            'alignment:left', 'alignment:center', 'alignment:right', 'alignment:justify'
        ],
        language: 'fa',
        ui: { language: 'fa' },
        contentLanguage: 'fa',
        alignment: { options: ['left', 'right', 'center', 'justify'] }
    }).catch(error => console.error('Error initializing the editor:', error));
});
