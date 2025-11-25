import React, { useEffect, useRef, useState } from 'react';
import StudioEditor from '@grapesjs/studio-sdk/react';
import '@grapesjs/studio-sdk/dist/style.css';

type Props = {
  onSave?: (editor: any) => void;
  projectData?: any;
};

export const Studio = ({ onSave, projectData }: Props) => {
  const editorRef = useRef<any>(null);
  const counterRef = useRef(0);
  const [loading, setLoading] = useState(false);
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

  if (loading) return <div>Loading...</div>;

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

            editor.on('load', () => {
              const frame = editor.Canvas.getFrameEl();
              const doc = editor.Canvas.getDocument();
              const body = editor.Canvas.getBody();
              const html = doc.documentElement;

              html.style.height = '200px';
              html.style.minHeight = '200px';
              html.style.maxHeight = '200px';
              html.style.overflow = 'hidden';

              body.style.height = '200px';
              body.style.minHeight = '200px';
              body.style.maxHeight = '200px';
              body.style.overflow = 'hidden';
              body.style.margin = '0 auto';
              body.style.position = 'relative';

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
                    component: `<h1>Hello World</h1
`,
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
