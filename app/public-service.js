// Remove the paused attribute from index.html in a recovery release to restore the guide.
(() => {
  function showServiceNotice() {
    if (document.documentElement.dataset.publicServicePaused !== 'true') return;
    const notice = document.createElement('section');
    notice.id = 'publicServiceNotice';
    notice.setAttribute('role', 'main');
    notice.setAttribute('aria-labelledby', 'publicServiceTitle');
    const heading = document.createElement('h1');
    heading.id = 'publicServiceTitle';
    heading.textContent = '서비스 점검으로 잠시 이용을 중단합니다. 정비 후 다시 찾아뵙겠습니다.';
    const detail = document.createElement('p');
    detail.textContent = '점검 중에는 배포용 기능을 사용할 수 없습니다.';
    const check = document.createElement('button');
    check.type = 'button';
    check.textContent = '업데이트 확인';
    check.onclick = () => {
      if (window.chrome?.webview) window.chrome.webview.postMessage('app-update-check');
      else detail.textContent = '점검 중에는 배포용 기능을 사용할 수 없습니다. 업데이트 확인은 설치된 프로그램에서 사용할 수 있습니다.';
    };
    notice.append(heading, detail, check);
    for (const child of document.body.children) {
      if (!['SCRIPT', 'STYLE'].includes(child.tagName)) child.inert = true;
    }
    document.body.append(notice);
    document.title = '디지몬 RPG · 배포용 점검 중';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showServiceNotice, {once:true});
  else showServiceNotice();
})();
