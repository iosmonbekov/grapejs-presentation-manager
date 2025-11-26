import { Fragment, useEffect, useState } from 'react';
import { Studio } from './components/Studio';
import { server, type Slide } from './server/server';
import styles from './styles.module.scss';
import { getSlideProperties } from './utils';
import cs from 'classnames';
import { mutableElementsServer, type MutableElement } from './server/mutableElements.server';

mutableElementsServer.defineAllCustomElements();

export const App = () => {
  const [forceRender, callForceRender] = useState(false);
  const [isCreate, setIsCreate] = useState(false);
  const [isCreateMutableElement, setIsCreateMutableElement] = useState(false);
  const [mutableElementTagName, setMutableElementTagName] = useState('');
  const [mutableElementToEdit, setMutableElementToEdit] = useState<null | MutableElement>(null);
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
    window.location.reload();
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
    window.location.reload();
  };

  const handleSaveMutableElement = (editor: any) => {
    const { data, html, css } = getSlideProperties(editor);

    mutableElementsServer.appendMutableElement({
      tagName: mutableElementTagName,
      data,
      html: html.replaceAll('<body>', '').replaceAll('</body>', ''),
      css,
    });

    setIsCreateMutableElement(false);
    setMutableElementTagName('');
    mutableElementsServer.defineAllCustomElements();
  };

  const handleEditMutableElement = (editor: any) => {
    const { data, html, css } = getSlideProperties(editor);

    mutableElementsServer.editMutableElement(mutableElementToEdit!.tagName, {
      tagName: mutableElementToEdit!.tagName,
      data,
      html: html.replaceAll('<body>', '').replaceAll('</body>', ''),
      css,
    });

    setMutableElementToEdit(null);
    mutableElementsServer.defineAllCustomElements();
    window.location.reload();
  };

  useEffect(() => {
    window.addEventListener('message', function (event) {
      // Optional: check event.origin for security
      const data = event.data;

      // console.log('DATA :LOL: ', event, event.data);

      const slides = server.getSlides();

      if (data.action === 'gotoSlide') {
        const slideId = data.slide;
        console.log('Navigate to slide:', slideId);

        const slide = slides[Number(slideId) - 1];

        setSlideToPreview(slide);
      }
    });
  }, []);

  useEffect(() => {
    mutableElementsServer.updateAllIframesWithinPage();
  }, []);

  useEffect(() => {
    setTimeout(() => {
      mutableElementsServer.updatePreviewIframeWithinPage();
    }, 100)
  }, [slideToPreview?.id])

  const mutableElements = mutableElementsServer.getMutableElements();

  return (
    <>
      {slideToPreview && (
        <>
          <h1>Preview</h1>
          <button onClick={() => setSlideToPreview(null)}>close</button>
          <div className={cs(styles['preview'], 'slide-preview')}>
            <iframe title={slideToPreview?.id} srcDoc={slideToPreview?.fullHtml}></iframe>
          </div>
        </>
      )}
      <h2>Slides</h2>
      <div className={cs(styles['container'], 'slides-container')}>
        {server.getSlides().map((slide) => (
          <div key={slide.id}>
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
      <button
        className={styles['create-slide-button']}
        onClick={() => setIsCreateMutableElement(!isCreateMutableElement)}
      >
        {isCreateMutableElement ? 'Cancel' : 'Create new mutable element'}
      </button>
      {isCreateMutableElement && (
        <>
          <input
            type="text"
            placeholder="Tag Name (unique)"
            id="mutable-element-tagname"
            value={mutableElementTagName}
            onChange={(e) => setMutableElementTagName(e.target.value)}
          />
          <Studio onSave={handleSaveMutableElement} mutableElements={mutableElements} />
        </>
      )}
      {isCreate && <Studio onSave={handleSlideCreate} mutableElements={mutableElements} />}
      {slideToEdit && (
        <Studio
          projectData={slideToEdit.data}
          onSave={handleSlideEdit}
          mutableElements={mutableElements}
        />
      )}
      {mutableElements.map((el) => (
        <Fragment key={el.tagName}>
          <h3>Mutable Element: &lt;{el.tagName}&gt;</h3>
          <button onClick={() => setMutableElementToEdit(el)}>edit</button>
        </Fragment>
      ))}
      {mutableElementToEdit && (
        <Studio
          projectData={mutableElementToEdit.data}
          onSave={handleEditMutableElement}
          mutableElements={mutableElements}
        />
      )}
    </>
  );
};

export default App;
