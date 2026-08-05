import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';

export default function AuthScreen() {
  const [tab, setTab] = useState('login');

  return (
    <div className="authWrap">
      <div className="authCard">
        <div className="authBrand">
          <div className="authMark">H</div>
          <div>
            <div className="authBrandTxt">HelloMate</div>
            <div className="authBrandSub">직원 관리자 콘솔</div>
          </div>
        </div>

        <div className="authTabs">
          <button className={`authTab${tab === 'login' ? ' on' : ''}`} onClick={() => setTab('login')}>
            로그인
          </button>
          <button className={`authTab${tab === 'signup' ? ' on' : ''}`} onClick={() => setTab('signup')}>
            회원가입
          </button>
        </div>

        {tab === 'login' ? <LoginPane /> : <SignupPane onSignedUp={() => setTab('login')} />}
      </div>
    </div>
  );
}

function LoginPane() {
  const { login, showToast } = useApp();
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!id.trim() || !pw.trim()) {
      setErr('아이디와 비밀번호를 입력해 주세요.');
      return;
    }
    setErr('');
    setLoading(true);
    try {
      await login({ id: id.trim(), password: pw });
    } catch (e) {
      setErr(e.message || '로그인에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="authPane on">
      <div className="authTitle">다시 오신 것을 환영해요</div>
      <div className="authDesc">담당 부서 계정으로 로그인해 주세요.</div>

      <div className="fGroup">
        <div className="fGroupLbl">아이디(이메일)</div>
        <input
          className="authInp"
          placeholder="name@hellomate.ac.kr"
          value={id}
          onChange={(e) => setId(e.target.value)}
        />
      </div>
      <div className="fGroup">
        <div className="fGroupLbl">비밀번호</div>
        <div className="pwRow">
          <input
            className="authInp"
            type="password"
            placeholder="비밀번호 입력"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          />
        </div>
      </div>
      <div className={`authErr${err ? ' show' : ''}`}>{err}</div>
      <button className="authBtn" onClick={handleSubmit} disabled={loading}>
        {loading ? '로그인 중…' : '로그인'}
      </button>
    </div>
  );
}

function SignupPane({ onSignedUp }) {
  const { signup, showToast } = useApp();
  const [key, setKey] = useState('');
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [keyErr, setKeyErr] = useState('');
  const [genErr, setGenErr] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setKeyErr('');
    setGenErr('');

    if (!key.trim() || !name.trim() || !position.trim() || !id.trim() || !pw.trim()) {
      setGenErr('초대 코드, 이름, 직책, 아이디, 비밀번호를 모두 입력해 주세요.');
      return;
    }
    if (pw.trim().length < 8) {
      setGenErr('비밀번호는 8자 이상 입력해 주세요.');
      return;
    }

    setLoading(true);
    try {
      const result = await signup({ key, name: name.trim(), position: position.trim(), id: id.trim(), password: pw });
      if (!result.ok) {
        setKeyErr(result.message);
        return;
      }
      showToast('가입이 완료되었습니다. 로그인해 주세요', '✅');
      onSignedUp?.();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="authPane on">
      <div className="authTitle">직원 계정 만들기</div>
      <div className="authDesc">발급받은 부서별 초대 코드로 본인 확인 후, 이름과 직책은 직접 입력해 주세요.</div>

      <div className="fGroup">
        <div className="fGroupLbl">초대 코드 <span className="req">*</span></div>
        <input
          className="authInp keyInp"
          placeholder="담당 부서에서 발급받은 초대 코드"
          value={key}
          onChange={(e) => { setKey(e.target.value); setKeyErr(''); }}
        />
        <div className="fGroupHint">담당 부서장 또는 관리자로부터 발급받은 초대 코드를 입력하세요. 1회만 사용할 수 있어요.</div>
        <div className={`authErr${keyErr ? ' show' : ''}`}>{keyErr}</div>
      </div>
      <div className="fGroup">
        <div className="fGroupLbl">이름 <span className="req">*</span></div>
        <input className="authInp" placeholder="예: 김민지" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="fGroup">
        <div className="fGroupLbl">직책 <span className="req">*</span></div>
        <input className="authInp" placeholder="예: 국제교류처 담당자" value={position} onChange={(e) => setPosition(e.target.value)} />
        <div className="fGroupHint">학생에게 보여질 이름과 직책이에요. 원하시는 대로 입력해 주세요.</div>
      </div>
      <div className="fGroup">
        <div className="fGroupLbl">아이디(이메일) <span className="req">*</span></div>
        <input className="authInp" placeholder="name@hellomate.ac.kr" value={id} onChange={(e) => setId(e.target.value)} />
      </div>
      <div className="fGroup">
        <div className="fGroupLbl">비밀번호 <span className="req">*</span></div>
        <input className="authInp" type="password" placeholder="8자 이상 입력" value={pw} onChange={(e) => setPw(e.target.value)} />
      </div>
      <div className={`authErr${genErr ? ' show' : ''}`}>{genErr}</div>
      <button className="authBtn" onClick={handleSubmit} disabled={loading}>
        {loading ? '가입 처리 중…' : '가입하고 시작하기'}
      </button>
    </div>
  );
}
