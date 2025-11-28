import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, type FC } from 'react';
import { slidesServer } from '../../server/slides.server';
import { getSlideProperties } from '../../utils';
import { mutableElementsServer } from '../../server/mutableElements.server';
import { Studio } from '../../components';

export const SlideEdit: FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const slideToEdit = id ? slidesServer.getSlide(id) : null;
  const mutableElements = mutableElementsServer.getMutableElements();

  useEffect(() => {
    mutableElementsServer.defineAllCustomElements();
  }, []);

  const handleSlideCreate = (editor: any) => {
    const { data, html, css, fullHtml } = getSlideProperties(editor);

    slidesServer.appendSlide({
      id: Date.now().toString(),
      data,
      html,
      css,
      fullHtml,
    });

    navigate('/');
  };

  const handleSlideEdit = (editor: any) => {
    if (!slideToEdit) throw new Error('No slide to edit');

    const { data, html, css, fullHtml } = getSlideProperties(editor);

    slidesServer.editSlide(slideToEdit.id, {
      id: slideToEdit.id,
      data,
      html,
      css,
      fullHtml,
    });

    navigate('/');
  };

  return (
    <>
      {slideToEdit ? (
        <Studio
          projectData={slideToEdit.data}
          onSave={handleSlideEdit}
          mutableElements={mutableElements}
        />
      ) : (
        <Studio onSave={handleSlideCreate} mutableElements={mutableElements} />
      )}
    </>
  );
};
