import type { Editor } from '@grapesjs/studio-sdk/dist/typeConfigs/gjsExtend.js';

export const getSlideProperties = (editor: Editor) => {
  const data = editor.getProjectData();

  // Get HTML
  const html = editor.getHtml();

  // Get CSS
  const css = editor.getCss();

  const fullHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    ${css}
  </style>
</head>
<body>
<script>
  document.addEventListener('click', function(e){
    const target = e.target.closest('.go-slide');
    if(target){
      const slideId = target.getAttribute('data-slide');
      // Send message to parent
      window.parent.postMessage({ action: 'gotoSlide', slide: slideId }, '*');
      e.preventDefault(); // prevent default link behavior
    }
  });
</script>
  ${html}
</body>
</html>
`;

  return { data, html, css: css ?? '', fullHtml };
};
