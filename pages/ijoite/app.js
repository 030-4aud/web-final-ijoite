/* 페이지: 플러스원(pages/ijoite/index.html)   만든 사람: 박희성(ijoite)
   맡은 기능: 플러스원 페이지(쓰는 API: NASA APOD, 키 이름: NASA_KEY)
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 내 사이트 README.md의 생성형 AI 사용 내역 참고 */

// renderApod : 우주 사진 배열 ⇒ 결과 칸에 카드 생성
function renderApod(items) {
  const result = document.getElementById("result");
  if (!items || items.length === 0) {
    result.innerHTML = "";
    setState(result, "empty", "표시할 우주 사진이 없습니다.");
    return;
  }

  let html = "";
  for (const item of items) {
    // NASA APOD는 간혹 이미지 대신 유튜브 영상(video)을 반환하므로 구분해서 처리
    let mediaHtml = "";
    if (item.media_type === "image" && item.url) {
      mediaHtml = `<img class="apod-media" src="${escapeHTML(item.url)}" alt="${escapeHTML(item.title)}">`;
    } else if (item.url) {
      mediaHtml = `
        <div class="apod-video">
          <a href="${escapeHTML(item.url)}" target="_blank" rel="noopener">영상 콘텐츠 보러 가기 ↗</a>
        </div>`;
    } else {
      mediaHtml = `<div class="apod-video">미리보기 이미지가 없습니다.</div>`;
    }

    html += `
      <article class="apod-card">
        ${mediaHtml}
        <div class="apod-body">
          <h2>${escapeHTML(item.title || "제목 없음")}</h2>
          <p class="apod-date">${escapeHTML(item.date || "날짜 정보 없음")}</p>
          <p class="apod-desc">${escapeHTML(item.explanation || "설명이 없습니다.")}</p>
        </div>
      </article>`;
  }

  result.innerHTML = html;
  setState(result, "done", "");
}

// loadApod : 날짜가 비어 있으면 랜덤 5장, 날짜가 있으면 해당 날짜 1장 불러오기
async function loadApod(dateStr) {
  const result = document.getElementById("result");
  const key = getKey("NASA_KEY");
  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 NASA_KEY가 없습니다");
    return;
  }

  setState(result, "loading", "우주 사진을 불러오는 중입니다.");
  try {
    let url = "https://api.nasa.gov/planetary/apod?api_key=" + encodeURIComponent(key) + "&count=5";
    if (dateStr) {
      url = "https://api.nasa.gov/planetary/apod?api_key=" + encodeURIComponent(key) + "&date=" + encodeURIComponent(dateStr);
    }

    const data = await fetchJSON(url);
    // 날짜 조회는 객체 1건, 랜덤 조회는 배열을 반환하므로 배열 형태로 통일
    const items = Array.isArray(data) ? data : [data];
    renderApod(items);
  } catch (err) {
    result.innerHTML = "";
    setState(result, "error", "우주 사진을 불러오지 못했습니다(" + err.message + ")");
  }
}

// 날짜 조회 버튼 클릭 이벤트
document.getElementById("loadDate").addEventListener("click", () => {
  const dateStr = document.getElementById("dateInput").value;
  if (dateStr === "") {
    loadApod("");
  } else {
    loadApod(dateStr);
  }
});

// 랜덤 5장 버튼 클릭 이벤트
document.getElementById("loadRandom").addEventListener("click", () => {
  document.getElementById("dateInput").value = "";
  loadApod("");
});

// 처음 열 때 랜덤 우주 사진 5장 불러오기
loadApod("");