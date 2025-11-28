import { Fragment, useEffect, useState } from 'react';
import { slidesServer } from './server/slides.server';
import styles from './styles.module.scss';
import cs from 'classnames';
import { mutableElementsServer } from './server/mutableElements.server';
import { useNavigate } from 'react-router-dom';

export const App = () => {
  const navigate = useNavigate();
  const [forceRender, callForceRender] = useState(false);

  const slides = slidesServer.getSlides();
  const mutableElements = mutableElementsServer.getMutableElements();

  useEffect(() => {
    mutableElementsServer.updateAllIframesWithinPage();
  }, []);

  return (
    <>
      <button className={styles['create-slide-button']} onClick={() => navigate('/slides/new')}>
        Create new slide
      </button>
      <button
        className={styles['create-slide-button']}
        onClick={() => navigate('/mutable-element/new')}
      >
        Create new mutable element
      </button>
      <h2 className=''>Slides</h2>
      <div className={cs(styles['container'], 'slides-container')}>
        {slides.map((slide) => (
          <div key={slide.id}>
            <button onClick={() => navigate(`/slides/edit/${slide.id}`)}>Edit</button>
            <button
              onClick={() => {
                slidesServer.removeSlide(slide.id);
                callForceRender(!forceRender);
              }}
            >
              Delete
            </button>
            <button onClick={() => navigate(`/slides/preview/${slide.id}`)}>Preview</button>
            <div key={slide.id} className={styles['slide']}>
              <iframe title={slide.id} srcDoc={slide.fullHtml}></iframe>
            </div>
          </div>
        ))}
      </div>
      <h2>Mutable Elements</h2>
      {mutableElements.map((el) => (
        <Fragment key={el.tagName}>
          <b>{el.tagName}</b>
          <button  className ='button' onClick={() => navigate(`/mutable-element/edit/${el.tagName}`)}>edit</button>
        </Fragment>
      ))}
    </>
  );
};
