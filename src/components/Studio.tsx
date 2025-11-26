import React, { useEffect, useRef, useState } from 'react';
import StudioEditor from '@grapesjs/studio-sdk/react';
import '@grapesjs/studio-sdk/dist/style.css';
import { type MutableElement } from '../server/mutableElements.server';

type Props = {
  onSave?: (editor: any) => void;
  projectData?: any;
  mutableElements?: MutableElement[];
};

export const Studio = ({ onSave, projectData, mutableElements }: Props) => {
  const editorRef = useRef<any>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!editorRef.current) return;
    setSaving(true);

    setSaving(false);
    if (onSave) onSave(editorRef.current);
  };

  useEffect(() => {
    return () => {
      localStorage.removeItem('gjsProject');
    };
  }, []);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '8px', borderBottom: '1px solid #ddd' }}>
        <button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
      <div style={{ flex: 1 }}>
        <StudioEditor
          onEditor={(editor) => {
            editorRef.current = editor;
            // If using loadProjectData after mount (alternative):
            // if (initialData) editor.loadProjectData(initialData);

            console.log('Mutable Elements: ', mutableElements);
            for (const element of mutableElements ?? []) {
              console.log('LOL: ', mutableElements);
              editor.BlockManager.add(element.tagName, {
                label: element.tagName.toUpperCase(),
                content: `<${element.tagName}></${element.tagName}>`,
              });
            }

            editor.on('load', () => {
              const frame = editor.Canvas.getFrameEl();
              const doc = editor.Canvas.getDocument();
              const body = editor.Canvas.getBody();

              // Set canvas size
              body.style.width = '200px';
              body.style.height = '200px';
              body.style.margin = '0 auto';
              body.style.overflow = 'hidden';

              // Optional: prevent body auto-expanding height
              doc.documentElement.style.height = '200px';
              frame.style.width = '200px';
              frame.style.height = '200px';
            });

            editor.BlockManager.add('goto-slide', {
              label: 'Go to Slide',
              category: 'Links',
              attributes: { class: 'fa fa-link' },
              content: {
                type: 'link', // can be 'default' or 'link'
                tagName: 'a',
                classes: ['go-slide'],
                attributes: { href: '#', 'data-slide': '0' },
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
                traits: [
                  { type: 'text', label: 'Slide ID', name: 'data-slide', placeholder: 'slide1' },
                ],
              },
            });

            if (projectData) {
              editor.loadProjectData(projectData);
            }
          }}
          options={{
            licenseKey: '',
            project: {
              type: 'web',
              default: {
                pages: [
                  {
                    name: 'new Slide',
                    component: `<h1>Hello World</h1>`,
                  },
                ],
              },
            },
          }}
        />
      </div>
    </div>
  );
};
