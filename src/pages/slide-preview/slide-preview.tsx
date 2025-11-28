import { useEffect, type FC } from 'react';
import { slidesServer } from '../../server/slides.server';
import styles from './styles.module.scss';
import { mutableElementsServer } from '../../server/mutableElements.server';
import cs from 'classnames';
import { useNavigate, useParams } from 'react-router-dom';

export const SlidePreview: FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const slides = slidesServer.getSlides();
  const slideToPreview = id ? slidesServer.getSlide(id) : null;

  useEffect(() => {
    window.addEventListener('message', function (event) {
      const data = event.data;

      if (data.action === 'gotoSlide') {
        const slideId = data.slide;
        console.log('Navigate to slide:', slideId);

        const slide = slides[Number(slideId) - 1];

        navigate(`/slides/preview/${slide.id}`);
      }
    });
  }, []);

  const nextSlide = (() => {
    if (!slideToPreview) return;
    const currentIndex = slides.findIndex((s) => s.id === slideToPreview.id);
    const nextIndex = (currentIndex + 1) % slides.length;
    return slides[nextIndex];
  })();

  const previousSlide = (() => {
    if (!slideToPreview) return;
    const currentIndex = slides.findIndex((s) => s.id === slideToPreview.id);
    const previousIndex = (currentIndex - 1 + slides.length) % slides.length;
    return slides[previousIndex];
  })();

  useEffect(() => {
    setTimeout(() => {
      mutableElementsServer.updatePreviewIframeWithinPage();
    }, 100);
  }, [slideToPreview?.id]);

  return (
    <>
      <h1>Preview</h1>
      <button onClick={() => navigate('/')}>close</button>
      <button disabled={!previousSlide} onClick={() => previousSlide && navigate(`/slides/preview/${previousSlide.id}`)}>previous</button>
      <button disabled={!nextSlide} onClick={() => nextSlide && navigate(`/slides/preview/${nextSlide.id}`)}>next</button>
      <div className={cs(styles['preview'], 'slide-preview')}>
        <iframe title={slideToPreview?.id} srcDoc={slideToPreview?.fullHtml}></iframe>
      </div>
    </>
  );
};
