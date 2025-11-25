import { useEffect, useState } from 'react';
import { Studio } from './components/Studio';
import { server, type Slide } from './server/server';
import styles from './styles.module.scss';
import { getSlideProperties } from './utils';

export const App = () => {
  const [forceRender, callForceRender] = useState(false);
  const [isCreate, setIsCreate] = useState(false);
  const [slideToEdit, setSlideToEdit] = useState<Slide | null>(null);
  const [slideToPreview, setSlideToPreview] = useState<Slide | null>(null);

  console.log('LOL: server: ', server.getSlides());

  const handleSlideCreate = (editor: any) => {
    const { data, html, css, fullHtml } = getSlideProperties(editor);

    server.appendSlide({
      id: Date.now().toString(),
      data,
      html,
      css,
      fullHtml,
    });

    setIsCreate(false);
  };

  const handleSlideEdit = (editor: any) => {
    const { data, html, css, fullHtml } = getSlideProperties(editor);

    server.editSlide(slideToEdit!.id, {
      id: slideToEdit!.id,
      data,
      html,
      css,
      fullHtml,
    });

    setSlideToEdit(null);
  };

  useEffect(() => {
    window.addEventListener('message', function (event) {
      // Optional: check event.origin for security
      const data = event.data;

      console.log('DATA :LOL: ', event, event.data);

      const slides = server.getSlides();

      if (data.action === 'gotoSlide') {
        const slideId = data.slide;
        console.log('Navigate to slide:', slideId);

        const slide = slides[Number(slideId) - 1];

        setSlideToPreview(slide);
      }
    });
  }, []);

  return (
    <>
      {slideToPreview && (
        <>
          <h1>Preview</h1>
          <button onClick={() => setSlideToPreview(null)}>close</button>
          <div className={styles['preview']}>
            <iframe title={slideToPreview?.id} srcDoc={slideToPreview?.fullHtml}></iframe>
          </div>
        </>
      )}
      <h2>Slides</h2>
      <div className={styles['container']}>
        {server.getSlides().map((slide) => (
          <div>
            <button onClick={() => setSlideToEdit(slide)}>Edit</button>
            <button
              onClick={() => {
                server.removeSlide(slide.id);
                callForceRender(!forceRender);
              }}
            >
              Delete
            </button>
            <button onClick={() => setSlideToPreview(slide)}>Preview</button>
            <div key={slide.id} className={styles['slide']}>
              <iframe title={slide.id} srcDoc={slide.fullHtml}></iframe>
            </div>
          </div>
        ))}
      </div>
      <button className={styles['create-slide-button']} onClick={() => setIsCreate(!isCreate)}>
        {isCreate ? 'Cancel' : 'Create new slide'}
      </button>
      {isCreate && <Studio onSave={handleSlideCreate} />}
      {slideToEdit && <Studio projectData={slideToEdit.data} onSave={handleSlideEdit} />}
    </>
  );
};

export default App;
