import type { Editor } from '@grapesjs/studio-sdk/dist/typeConfigs/gjsExtend.js';

export const addCustomBlocks = (editor: Editor) => {
  const options = [
    { id: '1', name: 'Option 1' },
    { id: '2', name: 'Option 2' },
    { id: '3', name: 'Option 3' },
  ];

  editor.Components.addType('text-with-sup', {
    model: {
      defaults: {
        tagName: 'div',
        draggable: true,
        editable: true,
        selectable: true,
        // Initial content
        content: 'Your text here',
        traits: [
          {
            type: 'select',
            label: 'Superscript ID',
            name: 'supId',
            options: options.map((opt) => ({
              id: opt.id,
              value: opt.id,
              name: opt.name,
            })),
          },
        ],
        script: function () {
          // This runs inside the editor preview
          const supId = this.getAttribute('supId');
          if (supId) {
            this.innerHTML = this.innerHTML.replace(/<sup>.*<\/sup>/, '') + `<sup>${supId}</sup>`;
          }

          const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
              if (mutation.type === 'attributes') {
                const supId = this.getAttribute('supId');
                if (supId) {
                  this.innerHTML =
                    this.innerHTML.replace(/<sup>.*<\/sup>/, '') + `<sup>${supId}</sup>`;
                }
              }
            });
          });

          observer.observe(this, {
            attributes: true, // listen for attribute changes
            attributeOldValue: true, // (optional) track old value
            attributeFilter: ['class', 'data-state'], // (optional) specific attributes
          });
        },
      },
    },
  });

  // Add the component to block manager to drag it into canvas
  editor.Blocks.add('text-with-sup-block', {
    label: 'Text with Superscript',
    category: 'Basic',
    content: { type: 'text-with-sup' },
  });

  editor.BlockManager.add('goto-slide', {
    label: 'Go to Slide',
    category: 'Links',
    attributes: { class: 'fa fa-link' },
    content: {
      type: 'link', // can be 'default' or 'link'
      tagName: 'a',
      classes: ['go-slide'],
      attributes: { href: '#', 'data-slide': '1' },
      // Empty children container
      components: [
        {
          type: 'text',
          content: 'Go to Slide',
        },
      ],
      // Allow dropping other components inside
      droppable: true,
      // Allow traits to edit the data-slide attribute
      traits: [{ type: 'text', label: 'Slide ID', name: 'data-slide', placeholder: 'slide1' }],
    },
  });
};
