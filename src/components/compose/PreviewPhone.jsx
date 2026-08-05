import React from 'react';

export default function PreviewPhone({ title, body, dept, urgent }) {
  const hasContent = title.trim() || body.trim();
  const accentColor = urgent ? '#E8633A' : dept.color;

  return (
    <div className="previewWrap">
      <div className="previewLbl">학생 화면 미리보기</div>
      <div className="phone">
        <div className="screen">
          <div className="sbar"><span>9:41</span><span>●●● 100%</span></div>
          <div className="appH2"><div className="t">공지사항</div></div>
          <div className="pbody">
            {!hasContent ? (
              <div className="emptyPreview">
                제목과 내용을 입력하면<br />학생에게 보이는 화면이<br />여기에 실시간으로 표시됩니다
              </div>
            ) : (
              <>
                <div className="ni2">
                  <div className="nbar2" style={{ background: accentColor }} />
                  <div style={{ flex: 1 }}>
                    <div className="ndrow2">
                      <span className="ndept2" style={{ color: accentColor }}>
                        {urgent ? '🔴 긴급 · ' : ''}{dept.name}
                      </span>
                      <span className="nago2">방금</span>
                    </div>
                    <div className="ntitle2">{title || '제목을 입력해 주세요'}</div>
                  </div>
                </div>

                <div className="previewDetailCard">
                  <div className="pdHead">
                    <div className="pdAvi" style={{ background: `${dept.color}22`, color: dept.color }}>{dept.avi}</div>
                    <div>
                      <div className="pdName">담당자</div>
                      <div className="pdDept">{dept.name}</div>
                    </div>
                  </div>
                  <div className="pdTitle">{title || '제목을 입력해 주세요'}</div>
                  <div className="pdBody">{body || '내용을 입력하면 여기에 표시됩니다.'}</div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
