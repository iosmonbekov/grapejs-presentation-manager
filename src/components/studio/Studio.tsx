import React, { useEffect, useRef, useState } from 'react';
import StudioEditor from '@grapesjs/studio-sdk/react';
import '@grapesjs/studio-sdk/dist/style.css';
import type { Editor } from "@grapesjs/studio-sdk/dist/typeConfigs/gjsExtend.js";
import { type MutableElement } from '../../server/mutableElements.server';
import { addCustomBlocks } from './customBlocks';
import { htmlContentOfPDF } from '../../../1';

type Props = {
  onSave?: (editor: Editor) => void;
  projectData?: any;
  mutableElements?: MutableElement[];
};

export const Studio = ({ onSave, projectData, mutableElements }: Props) => {
  const editorRef = useRef<Editor>(null);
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

            for (const element of mutableElements ?? []) {
              editor.BlockManager.add(element.tagName, {
                label: element.tagName.toUpperCase(),
                content: `<${element.tagName}></${element.tagName}>`,
              });
            }

            // editor.on('load', () => {
            //   const frame = editor.Canvas.getFrameEl();
            //   const doc = editor.Canvas.getDocument();
            //   const body = editor.Canvas.getBody();

            //   // Set canvas size
            //   body.style.width = '400px';
            //   body.style.height = '400px';
            //   body.style.margin = '0 auto';
            //   body.style.overflow = 'hidden';

            //   // Optional: prevent body auto-expanding height
            //   doc.documentElement.style.height = '400px';
            //   frame.style.width = '400px';
            //   frame.style.height = '400px';
            // });

            if (projectData) {
              editor.loadProjectData(projectData);
            }

            addCustomBlocks(editor);
          }}
          options={{
            licenseKey: '',
            project: {
              type: 'web',
              default: {
                pages: [
                  {
                    name: 'new Slide',
                    component:  '<h1>Hello World</h1>',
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
