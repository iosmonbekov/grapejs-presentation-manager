import { useEffect, useState, type FC } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSlideProperties } from '../../utils';
import { Studio } from '../../components';
import { mutableElementsServer } from '../../server/mutableElements.server';

export const MutableElementEdit: FC = () => {
  const navigate = useNavigate();
  const { tagName } = useParams();
  const mutableElementToEdit = tagName ? mutableElementsServer.getMutableElement(tagName) : null;
  const [mutableElementTagName, setMutableElementTagName] = useState(mutableElementToEdit ? mutableElementToEdit.tagName : '');

  const mutableElements = mutableElementsServer.getMutableElements();

  useEffect(() => {
    mutableElementsServer.defineAllCustomElements();
  }, []);

  const handleSaveMutableElement = (editor: any) => {
    const { data, html, css } = getSlideProperties(editor);

    mutableElementsServer.appendMutableElement({
      tagName: mutableElementTagName,
      data,
      html: html.replaceAll('<body>', '').replaceAll('</body>', ''),
      css,
    });

    navigate('/');
  };

  const handleEditMutableElement = (editor: any) => {
    const { data, html, css } = getSlideProperties(editor);

    mutableElementsServer.editMutableElement(mutableElementToEdit!.tagName, {
      tagName: mutableElementToEdit!.tagName,
      data,
      html: html.replaceAll('<body>', '').replaceAll('</body>', ''),
      css,
    });

    navigate('/');
  };

  return (
    <>
      <input
        type="text"
        placeholder="Tag Name (unique)"
        id="mutable-element-tagname"
        value={mutableElementTagName}
        onChange={(e) => setMutableElementTagName(e.target.value)}
      />
      {mutableElementToEdit ? (
        <Studio
          projectData={mutableElementToEdit.data}
          onSave={handleEditMutableElement}
          mutableElements={mutableElements}
        />
      ) : (
        <Studio onSave={handleSaveMutableElement} mutableElements={mutableElements} />
      )}
    </>
  );
};
