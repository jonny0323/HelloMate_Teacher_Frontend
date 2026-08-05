# HelloMate 관리자 콘솔 (React)

기존 단일 HTML 프로토타입을 유지보수 가능한 React 프로젝트로 포팅한 버전입니다.
디자인/기능은 원본과 동일하며, 구조만 컴포넌트 단위로 분리했습니다.

## 실행 방법

```bash
npm install
npm run dev       # http://localhost:5173
npm run build      # dist/ 에 정적 빌드 생성
```

## 폴더 구조

```
src/
  main.jsx                  앱 진입점
  App.jsx                   로그인 여부에 따라 AuthScreen ↔ 메인 앱 셸 전환
  context/
    AppContext.jsx           전역 상태 (로그인, 뷰 네비게이션, 학생/메시지, 발송함, 토스트)
  data/
    mockData.js               데모용 목데이터 (부서, 학생, 발송 이력, 대상 그룹, 가입 키)
  components/
    Sidebar.jsx                좌측 네비게이션 + 로그아웃 메뉴
    Topbar.jsx                 상단 타이틀 바
    Toast.jsx                  하단 토스트 알림
    icons.jsx                  공용 SVG 아이콘
    auth/AuthScreen.jsx         로그인 / 회원가입
    compose/
      DeptSelector.jsx          보내는 부서 선택 칩
      AudienceTabs.jsx          전체/학과·국가별/개별 선택 탭 + 학생 피커
      PreviewPhone.jsx          학생 화면 실시간 미리보기
    messages/
      StudentList.jsx           1:1 메시지 학생 목록
      ChatPane.jsx               채팅 화면
  views/
    Dashboard.jsx               대시보드
    Compose.jsx                 새 공지 작성
    SentList.jsx                발송함
    Messages.jsx                개별 메시지 (StudentList + ChatPane 조합)
  styles/
    index.css                   전역 스타일 (원본 CSS 변수/클래스 그대로 이식)
```

## 상태 관리

- 전역 상태(로그인 사용자, 네비게이션, 학생 목록/채팅, 발송함, 토스트)는 `AppContext`에서
  관리하고, 각 뷰/컴포넌트에서는 `useApp()` 훅으로 꺼내 씁니다.
- 공지 작성 폼(`Compose.jsx`)의 입력값은 해당 뷰 안에서만 쓰이는 로컬 상태라 컴포넌트 안에
  두었습니다. 다른 화면으로 이동했다가 돌아오면 폼이 초기화됩니다. (원본 HTML은 화면을
  display:none 으로만 숨겨서 입력값이 유지됐는데, 필요하면 이 폼 상태도 AppContext로
  올려서 유지되게 바꿀 수 있어요.)

## 참고 / 다음 단계로 좋은 것들

- 지금은 전부 목데이터(`src/data/mockData.js`)로 동작합니다. 실제 백엔드가 생기면
  `AppContext.jsx` 안의 `login`, `signup`, `sendChatMessage`, `sendNotice` 같은 함수들만
  API 호출로 바꿔주면 나머지 컴포넌트는 그대로 재사용됩니다.
- 발송함의 "삭제"는 원본처럼 토스트만 띄우고 실제로 목록에서 지우지는 않습니다. 실제 삭제
  기능이 필요하면 `AppContext`에 `deleteNotice` 액션을 추가하면 됩니다.
- 폼 유효성 검사, 로그인 비밀번호 검증 등은 데모 수준이라, 실 서비스 전환 시 서버 검증이
  필요합니다.
