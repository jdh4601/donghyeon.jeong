---
title: LLM 기반 패턴 생성 기술에 대한 생각
date: null
published: true
---
한 패션 디자이너가 이렇게 말했다. AI 패턴은 너무 변수가 많고 복잡해서 근시일 내에 AI가 대체하지 못할 거라고. 처음엔 나도 그렇게 생각했다. 하지만 내 생각은 다르다. 나는 AI 패턴의 상용화에 꽤 낙관적이다. 패턴 생성이라는 버티컬 AI는 더 이상 프론티어 랩들의 전유물이 아니다. 그냥 아직 우리 눈에 보이지 않을 뿐이다. 실제로 중국의 Style3D Research 팀이 [Design2GarmentCode](https://openaccess.thecvf.com/content/CVPR2025/papers/Zhou_Design2GarmentCode_Turning_Design_Concepts_to_Tangible_Garments_Through_Program_Synthesis_CVPR_2025_paper.pdf?utm_source=chatgpt.com)는 자연어 지시를 패턴을 만드는 코드로 바꾸어, 시뮬레이션에서 옷이 당기는 부위에 맞게 패턴을 수정하는 것까지 구현하는 데 성공했다.

그렇다면 이미 생산까지 마친 패턴을 기반으로, 샘플실에 바로 넘길 수 있는 완성도 높은 패턴을 AI로 생성이 가능할까? 나는 이것도 충분히 가까운 시일 내에 가능하다고 생각한다. 단, 아래 3가지 조건을 모두 충족해야 한다.

**1/ 신뢰도 높은 production-ready 패턴**

먼저, 생산 가능(production-ready)하다는 말을 더 정확하게 정의해야할 필요가 있는데, 내가 가능하다고 생각하는 수준은 패턴사가 핵심 변경 사항을 확인하면, 바로 샘플실에서 바로 첫 샘플을 뜰 수 있는 수준이다.

제미나이로 생성한 패턴이 현실적으로 입을 수 없는 패턴인 경우가 잦은데, 패턴처럼 오류 비용이 큰 산업에서 중요한 건 생성 능력이 아니다. 핵심은 검증 구조(verification-layer)이다. '생성이 되는지'와 '생성된 결과물을 내가 마음 놓고 쓸 수 있는지'는 아예 다른 차원의 문제다. 정교한 엔지니어링도 물론 중요하겠지만, 신뢰가 가장 중요하다. 설명할 때마다 결과물이 미세하게 달라지는 일관성 문제가 발생하면 유저들은 더 이상 결과물을 신뢰할 수 없게 된다.

이를 위해서, 원단의 물성과 부자재(벨크로, 자석, 끈, 버클 등)를 AI가 모두 이해해야 한다. 또한 에이전트가 어떤 프로세스를 거쳐 error를 스스로 잡아낼 것인가에 대한 가드레일 설계가 필요하다. TDD와 컴파일러 덕분에 코딩 에이전트가 안전하게 작동하는 논리와 같다. 특수한 봉제 처리나 후가공 같은 제조 공정도 고려해야 한다. 그리고 마지막에는 이러한 데이터를 모두 integration하는 과정이 필요한데, 내가 알기론 CLO 팀에서도 이 작업에 꽤나 공을 들이고 있다고 한다(실제로 CLO에서는 디자인 이미지를 보고 BOM을 만드는 데 필요한 정보를 자동으로 뽑아내는 기술을 개발하고 있다)

**2/ 디자이너의 의도 정렬 문제**

프롬프트에 의존하면 안된다. 그리고 이게 가능하려면 가장 먼저 의류, 패턴, 원단, 부자재 같은 핵심 실물 아이템을 완전히 디지털화해야 한다. 그래야 AI가 컨텍스트로 활용이 가능하다. 프롬프트 텍스트에만 의존하여 생성한다면 이런 수많은 맥락을 놓치게 되는 것이다. 예를 들어, “밑단을 2cm 넓혀줘”와 “부츠를 신었을 때 다리가 길어 보이게 무릎 아래로 구불구불하게 떨어지게 해줘”는 전혀 다르다.

만약 디자이너가 "지난 시즌 데님의 허리와 힙은 그대로 두고, 이 부츠에 맞춰 무릎 아래만 바꿔줘" 라고 프롬프트를 입력하면 AI는 어떻게 행동할까? 아마도 높은 확률로 "요청대로 수정했습니다." 라고 말하며, 밑단 둘레를 2cm 늘리고 무릎 위 곡선은 그대로 둘 것이다. 하지만 이게 디자이너가 의도한 디자인은 아닐 것이다. 정확성의 범위를 훨씬 더 좁혀야 한다.

내가 생각하는 가장 이상적인 시나리오는 이렇다. AI가 지난 시즌의 최종 승인된 패턴과, 모델의 실제 착용 사진, 원부자재와 테크팩을 모두 읽는다. 무릎 아래부터 완만하게 퍼지는 패턴과, 종아리부터 퍼지는 패턴을 생성해서 나란히 보여준 뒤, 어떤 디자인을 의도한 것인지 디자이너에게 질문하는 것이다. 그리고 선택을 하면 해당 패턴은 다음 수정의 중요한 기준으로 삼는다. 컨텍스트가 계속 쌓이면서 모든 판단을 새로 하지 않아도 된다.


3/ 시스템을 갖추어야 한다.

기존 패턴이 어디에, 어떤 형태로 있느냐가 결정적이다. 1번과 2번에서 나타나는 문제를 해결하려면 지난 시즌의 패턴들이 CAD나 CLO 파일 포맷으로 존재해야 한다. AI는 브랜드의 지난 시즌의 최종 패턴들을 참고하여, 비정형화된 데이터들을 source of truth로 만들어두어야 한다. 그래야 Ai가 최종 패턴을 자유자재로 꺼내 활용할 수 있다. (문제는 본생산 패턴은 외주 패턴실에만 있을 수도 있고, 종이 패턴만 가지고 있을 수도 있다는 점이다)

이러한 맥락에서 CLO Virtual Fashion에서 지금 만들고 있는 CLO-SET이 꽤나 흥미롭다. 작업지시서와 BOM을 모두 클라우드에서 팀 협업 용도로 관리한다. Jaden Oh는 인터뷰에서 디자인 이미지를 보고 BOM 작성에 필요한 정보를 추출하는 기술도 개발 중이라고 밝혔다.

---

현재 나와있는 AI 기반 패턴 생성 연구들을 간단하게 정리해보았다.

> [!summary]
> | 논문 | 학회 | 한 줄 요약 | 링크 |
> |---|---|---|---|
> | ChatGarment | CVPR 2025 | VLM이 옷 스펙 JSON을 말하면 GarmentCode가 패턴을 그린다 | [arXiv](https://arxiv.org/abs/2412.17811) |
> | Design2GarmentCode | CVPR 2025 | LMM이 패턴을 그리는 Python 프로그램을 직접 짠다 | [arXiv](https://arxiv.org/abs/2412.08603) |
> | AIpparel | CVPR 2025 Highlight | LLM이 패턴 자체를 토큰으로 말한다 | [arXiv](https://arxiv.org/abs/2412.03937) |
> | GarmentDiffusion | IJCAI 2025 | diffusion으로 패턴의 모든 선을 한 번에 그린다 | [arXiv](https://arxiv.org/abs/2504.21476) |
> | TailorCoPilot (추가) | UIST 2026 | 패턴을 버전 관리하고, 에이전트가 연산을 제안한다 | [arXiv](https://arxiv.org/abs/2608.25462) |

## 읽기 전에: 모든 논문의 뿌리, GarmentCode

4편 중 3편이 GarmentCode를 기반으로 삼는다. 그래서 GarmentCode를 먼저 이해하면 나머지가 쉽게 읽힌다.

- 논문: GarmentCode: Programming Parametric Sewing Patterns (SIGGRAPH Asia 2023)
- 저자: Maria Korosteleva, Olga Sorkine-Hornung (ETH Zurich)
- 링크: [arXiv](https://arxiv.org/abs/2306.03642) · [PDF](https://arxiv.org/pdf/2306.03642) · [코드](https://github.com/maria-korosteleva/GarmentCode) (MIT, 스타 440개)

GarmentCode는 옷 패턴을 프로그래밍 언어처럼 만드는 DSL이다. 객체지향 원리를 옷에 적용해서, 몸판, 소매, 칼라, 스커트를 "부품(component)"으로 만들고 조립한다. 부품마다 의미 있는 파라미터(소매 길이, 스커트 플레어 정도 등)가 있고, 파라미터를 바꾸면 봉제 관계까지 올바른 패턴이 자동으로 다시 만들어진다. 원하는 위치에 다트를 넣는 것 같은 저수준 작업도 자동화한다.

핵심은 이것이다. LLM이 좌표를 직접 만들면 봉제가 맞지 않는 패턴이 나오기 쉽다. 하지만 LLM이 GarmentCode의 파라미터만 고르면, 패턴의 정확성은 프로그램이 보장한다. 이 아이디어가 아래 논문들의 출발점이다.

---

## 1. ChatGarment: 대화로 옷을 추정하고, 만들고, 고친다

![paper-chatgarment-teaser.png](/published-media/a8508507792384e045171089d547bf1a7738cfa8509b46a28a67dcb8623703e7.png)
*(a) 사진을 넣으면 (b) 패턴, 3D 옷, 애니메이션까지 추정한다. (c)~(e) "긴 소매로 바꿔줘"라고 말하면 패턴이 수정된다.*

- 제목: ChatGarment: Garment Estimation, Generation and Editing via Large Language Models
- 학회: CVPR 2025
- 저자: Siyuan Bian, Chenghao Xu, Yuliang Xiu, Artur Grigorev, Zhen Liu, Cewu Lu (상하이교통대, 막스플랑크 연구소 등)
- 링크: [arXiv](https://arxiv.org/abs/2412.17811) · [PDF](https://arxiv.org/pdf/2412.17811) · [프로젝트 페이지](https://chatgarment.github.io/) · [코드](https://github.com/biansy000/ChatGarment) (Apache-2.0, 스타 171개) · [데이터셋](https://huggingface.co/datasets/sy000/ChatGarmentDataset)

### 무엇을 풀었나

기존 방법들은 실제 사진에서 잘 동작하지 않거나, 대화로 수정하는 기능이 없었다. ChatGarment는 세 가지를 하나의 대화 안에서 처리한다.

1. 추정: 실제 사진이나 스케치에서 패턴을 추정한다.
2. 생성: 텍스트 설명으로 패턴을 만든다.
3. 편집: "치마를 종아리 길이로, 스타일은 그대로"처럼 지시하면 패턴을 고친다.

![paper-chatgarment-dialog.png](/published-media/253ee8cdd80da79787a2aa6a53e546a4be89731d00073dcf7818a79d725addb2.png)
*VLM은 `[STARTS] {'design': ...} [ENDS]` 형태의 JSON을 답하고, JSON2Garment 모듈이 이것을 3D 옷으로 바꾼다.*

### 어떻게 풀었나

VLM(LLaVA 기반)을 파인튜닝해서 JSON 파일을 직접 출력하게 했다. JSON에는 두 종류의 정보가 들어간다.

- 텍스트 정보: 옷 종류, 스타일 (예: 칼라 종류, 소매 유무)
- 연속 숫자: 길이, 폭 같은 치수

이 JSON을 GarmentCode가 받아 패턴을 만든다. 논문은 VLM이 배우기 쉽도록 GarmentCode를 단순화하고 옷 종류를 늘렸다. 학습 데이터는 이미지-패턴 쌍과 텍스트-패턴 쌍을 자동 파이프라인으로 대량 생성했다.

![paper-chatgarment-edit.png](/published-media/c8d5336e4bce49a8eea6656e22e28f028370027f3491b0b3630c90bb919df037.png)
*편집 결과를 기존 방법과 비교한 그림.*

### 내 설계안에 주는 시사점

- "LLM은 구조화된 스펙만 말하고, 정확성은 파라메트릭 모델이 보장한다"는 구조가 설계안의 L4 Intent Compiler와 같다.
- 한계: 편집 대상이 GarmentCode로 만든 옷이다. 브랜드가 CLO로 만든 기존 패턴을 편집하지는 못한다.
- 읽을 때 볼 부분: JSON 스키마를 어떻게 설계했는지, 편집 지시를 어떻게 학습 데이터로 만들었는지.

---

## 2. Design2GarmentCode: LLM이 패턴을 그리는 프로그램을 짠다

![paper-design2garmentcode-teaser.png](/published-media/c5d75144573067d2acad317bd2f547d55b39018608b2048530fe541c9b3b3505.png)

- 제목: Design2GarmentCode: Turning Design Concepts to Tangible Garments Through Program Synthesis
- 학회: CVPR 2025
- 저자: Feng Zhou, Ruiyang Liu, Chen Liu, Gaofeng He, Yong-Lu Li, Xiaogang Jin (Style3D Research, 저장대, 상하이교통대)
- 링크: [arXiv](https://arxiv.org/abs/2412.08603) · [PDF](https://arxiv.org/pdf/2412.08603) · [CVF 공식본](https://openaccess.thecvf.com/content/CVPR2025/papers/Zhou_Design2GarmentCode_Turning_Design_Concepts_to_Tangible_Garments_Through_Program_Synthesis_CVPR_2025_paper.pdf) · [프로젝트 페이지](https://style3d.github.io/design2garmentcode/) · [코드](https://github.com/Style3D/design2garmentcode-impl) (MIT, 스타 67개)

### 무엇을 풀었나

디자인 아이디어는 사진, 텍스트, 스케치, 또는 그 조합으로 들어온다. 반면 패턴은 정밀한 좌표와 복잡한 봉제 관계를 가진 벡터 데이터다. 둘 사이의 간극이 크다. 이 논문은 그 간극을 "프로그램"으로 잇는다.

### 어떻게 풀었나

ChatGarment가 JSON을 출력했다면, Design2GarmentCode는 GarmentCode 문법의 Python 프로그램 자체를 생성한다. LMM은 이미 방대한 패턴 제작 지식을 알고 있으므로, 새 부품이 필요하면 프로그램을 새로 짜서 만든다.

![paper-design2garmentcode-pipeline.png](/published-media/6d8d4842f17e1a31552a53db7c495b602136f04938a73d8ab705e5852758d7ca.png)
*(1) 기존 옷 프로그램을 학습하고 (2) 프롬프트를 합성하고 (3) 디자인을 이해하고 (4) 프로그램을 합성한 뒤 (6) 결과를 원래 디자인과 비교해 다시 고친다.*

그림에서 가장 중요한 부분은 (6) Design Comparison이다. 생성한 옷을 원래 디자인과 비교하고, 차이가 있으면 다시 프로그램을 고친다. 내 설계안의 Verifier 루프와 같은 구조다.

![paper-design2garmentcode-sketch.png](/published-media/1a109a0fc7072c35248b8b2f90a67ed9e69ef9309f667cf0a04cb002784d225a.png)
*디자이너 스케치를 입력으로 받은 결과.*

### 내 설계안에 주는 시사점

- 파인튜닝 없이 LMM의 기존 지식을 활용한다. 그래서 학습 효율이 ChatGarment보다 높다고 주장한다.
- "생성 → 비교 → 수정" 루프는 레퍼런스 이미지 비교 Verifier를 만들 때 직접 참고할 수 있다.
- CLO의 경쟁사 Style3D 연구팀의 논문이다. Style3D가 이 방향에 투자하고 있다는 증거다. (Style3D 분석 참고)
- 읽을 때 볼 부분: 프로그램 합성 프롬프트 구성, Design Comparison 단계의 비교 기준.

---

## 3. AIpparel: LLM이 패턴을 "직접 말한다"

![paper-aipparel-teaser.png](/published-media/138175e0fffd45610686c77c51f24074a8ca50ef0f1b88a78271c1e28411852e.png)

- 제목: AIpparel: A Multimodal Foundation Model for Digital Garments
- 학회: CVPR 2025 Highlight
- 저자: Kiyohiro Nakayama, Jan Ackermann, Timur Levent Kesdogan, Yang Zheng, Maria Korosteleva, Olga Sorkine-Hornung 외 (스탠퍼드, ETH Zurich)
- 링크: [arXiv](https://arxiv.org/abs/2412.03937) · [PDF](https://arxiv.org/pdf/2412.03937) · [프로젝트 페이지](https://georgenakayama.github.io/AIpparel/) · [코드](https://github.com/georgeNakayama/AIpparel-Code) (MIT, 스타 67개) · [데이터셋](https://huggingface.co/georgeNakayama/AIpparel)

### 무엇을 풀었나

ChatGarment와 Design2GarmentCode는 GarmentCode라는 중간 표현에 기댄다. 그래서 GarmentCode가 표현하지 못하는 옷은 만들 수 없다. AIpparel은 중간 표현 없이 LLM이 패턴 자체를 출력하게 한다.

### 어떻게 풀었나

![paper-aipparel-method.jpg](/published-media/14aeba5b811dc09721a79c5332d1f687492a82c0b90ab4aedc5f2f96b46bca82.jpg)

1. 12만 벌이 넘는 옷에 텍스트, 이미지, 패턴을 모두 붙인 대규모 데이터셋(GCD-MM)을 만들었다. GarmentCode의 데이터셋에 설명문과 편집 지시를 추가한 것이다.
2. 패턴을 LLM이 효율적으로 예측할 수 있도록 새로운 토큰화 방식을 제안했다. 패널, 모서리, 봉제 관계를 짧은 토큰 열로 압축한다.
3. 대형 멀티모달 모델(LLaVA 1.5 기반)을 이 데이터로 파인튜닝했다. 이산 토큰과 연속 좌표를 함께 학습한다.

![paper-aipparel-editing.png](/published-media/4254c378a1087d8ddd5c6b1cbe195e75a606a0adb59a0431fa3c39f1b660e087.png)
*"치마를 길게", "후드를 추가해줘" 편집에서 기존 방법(DressCode)과 AIpparel을 비교한 그림. DressCode는 옷 전체가 바뀌지만 AIpparel은 요청한 부분만 바뀐다.*

### 내 설계안에 주는 시사점

- 위 편집 비교 그림이 내가 원하는 것을 정확히 보여 준다. "요청한 부분만 바꾸고 나머지는 보존한다."
- 다만 AIpparel도 자체 데이터 형식의 패턴을 다룬다. CLO 패턴을 입력으로 받으려면 변환기가 필요하다.
- 공동 저자에 GarmentCode를 만든 Maria Korosteleva가 있다. 이 분야의 핵심 연구 그룹이다.
- 읽을 때 볼 부분: 패턴 토큰화 방식. CLO의 `ExportPatternJSON`을 LLM에 넣을 때 어떤 형태로 압축할지 참고할 수 있다.

---

## 4. GarmentDiffusion: 패턴의 모든 선을 한 번에 그린다

![paper-garmentdiffusion-teaser.png](/published-media/3aec1d670bacb71adbf9cec371b95fadad5a79178f1063a4144139fb60227164.png)

- 제목: GarmentDiffusion: 3D Garment Sewing Pattern Generation with Multimodal Diffusion Transformers
- 학회: IJCAI 2025
- 저자: Xinyu Li, Qi Yao, Yuanda Wang (Shenfu Research)
- 링크: [arXiv](https://arxiv.org/abs/2504.21476) · [PDF](https://arxiv.org/pdf/2504.21476) · [IJCAI 공식본](https://www.ijcai.org/proceedings/2025/0163.pdf) · [프로젝트 페이지](https://shenfu-research.github.io/Garment-Diffusion/) · [코드](https://github.com/Shenfu-Research/GarmentDiffusion) (스타 59개)

### 무엇을 풀었나

LLM 방식(AIpparel, 이전의 DressCode)은 패턴을 토큰 하나씩 순서대로 생성한다. 그래서 느리다. GarmentDiffusion은 이 속도 문제를 푼다.

### 어떻게 풀었나

![paper-garmentdiffusion-tokenize.png](/published-media/abb455666acbdb3f827845b12fa4888d014061c0e31a94dab507e615f8c9b2ce.png)
*패턴의 모서리 파라미터를 짧은 "모서리 토큰"으로 압축하는 방식.*

- 패턴의 모서리를 압축된 토큰으로 표현한다. 시퀀스 길이가 기존 SewingGPT(DressCode)보다 10배 짧다.
- diffusion transformer로 모든 모서리 토큰을 동시에 노이즈 제거한다. 패널이나 모서리 수와 관계없이 단계 수가 일정하다.
- 결과적으로 SewingGPT보다 100배 빠르다고 주장한다. 센티미터 단위로 정밀한 벡터 패턴을 만든다.

입력으로는 텍스트, 이미지, 그리고 "미완성 패턴"을 받는다.

![paper-garmentdiffusion-autocomplete.png](/published-media/a8eecadf37f1d2a7ad4d2ea4921ae4b1d25eb2d42c47f27f93d7ce8fcc9cf610.png)
*패턴 조각 하나(왼쪽 색칠된 조각)와 텍스트를 주면 나머지 패턴을 완성하는 예시.*

### 내 설계안에 주는 시사점

- 위 "패턴 자동 완성" 기능이 흥미롭다. 기존 패턴 일부를 고정하고 나머지를 생성하는 방식은 "기존 작업물 보존 + 부분 수정"에 응용할 여지가 있다.
- 다만 LLM 대화형 편집 기능은 없다. 4편 중에서는 내 목표와 거리가 가장 멀다.
- 읽을 때 볼 부분: 미완성 패턴을 조건으로 넣는 방식.


## 5. TailorCoPilot

![style3d-tailorcopilot-overview.png](/published-media/409fd88da21542a0bc2fb599ea307afa4501a0cfe7466da641168f81fc53f5d7.png)
*초보자가 "사랑스럽고 흐르는 느낌의 스퀘어넥 원피스"를 요청하면, VLM이 라이브러리에서 기본 패턴을 찾고, `SpreadPanel()`, `ExtendPoint()` 같은 연산을 단계별로 제안해서 최종 패턴으로 바꾼다.*

- 제목: TailorCoPilot: Enabling Agentic Pattern Making with Version-Controlled State Tracking
- 학회: ACM UIST 2026 (arXiv 공개 2026년 8월 26일)
- 저자: Yuexin Sun, Zhaohui Wang (동화대), Ruiyang Liu, Demian Kong, Qian He, Gaofeng He, Huamin Wang (Style3D Research)
- 링크: [arXiv](https://arxiv.org/abs/2608.25462) · [PDF](https://arxiv.org/pdf/2608.25462) · [프로젝트 페이지](https://fox2049.github.io/tailorcopilot/)
- 코드: 조사 시점에는 공개되지 않았다.

### 왜 이 논문이 가장 중요한가

앞의 4편은 "옷을 새로 생성"하는 문제를 풀었다. TailorCoPilot은 "기존 패턴에 연산을 가해 단계적으로 고치는" 문제를 푼다. 이것은 내 설계안의 문제와 같다.

### 핵심 구조: TailorTrace

![style3d-tailorcopilot-trace.png](/published-media/f78a35b09d5729a56b0424d497c6ecabcbe141d38255cdfcfc1e0ba1c44004f9.png)
*패턴 상태(2D 패턴 필수, 3D 드레이핑과 메타데이터 선택)를 정의하고, 전문가의 작업을 연산 기록으로 캡처한다. 2D/3D 검사를 통과해야 커밋되고, Git처럼 브랜치를 나눈다.*

1. 패턴을 구조화된 상태로 표현한다. 필수 요소는 패널, 모서리, 점, 봉제선이다.
2. 패턴 변경을 이 기본 요소에 대한 명시적 연산 순서로 기록한다. 예: `MovePoint()`, `AddPoint()`, `SpreadPattern()`, `RemoveDart()`, `ScalePattern()`.
3. 모든 변경은 2D/3D 검사를 통과해야 커밋된다. 실패하면 되돌린다.
4. 전문가가 평소처럼 작업하면, 그 기록이 암묵지로 쌓인다. 이 기록은 초보자 교육과 에이전트 학습에 쓰인다.

TailorCoPilot은 이 위에서 동작하는 에이전트다. 8단계로 진행한다: 디자인 입력, 기본 패턴 선택, 옷 비교, 신경-기호 추론, 기호 실행, 3D 검증, 사용자 개입, 최종 출력.

### 내 설계안과 비교

| 설계안 | TailorCoPilot |
|---|---|
| L1 GSM (패턴의 의미 모델) | 패널, 모서리, 점, 봉제선으로 구성한 구조화 상태 |
| L4 Intent Compiler (의도를 연산으로) | VLM이 `SpreadPanel()` 같은 연산을 제안 |
| Verifier | 2D/3D 검사 후 커밋 |
| Version Store | Git 스타일 브랜치와 커밋 |
| L3 Brand Context | 교과서와 전문가 작업 기록을 지식으로 활용 |

거의 1:1로 대응한다. 다만 차이도 분명하다.

- TailorCoPilot은 Style3D 자체 패턴 GUI 안에서 동작한다. CLO와는 관계가 없다.
- 사용자는 초보 패턴사다. 브랜드의 기존 작업물을 브랜드 기준으로 수정하는 시나리오와는 초점이 다르다.
- 코드가 공개되지 않았다.

> [!important] 설계안에 미치는 영향
> "기존 작업물을 의미 단위로 수정하고 검증하는 영역은 비어 있다"는 판단은 CLO 생태계에서만 유효하다. 경쟁사 Style3D는 자체 도구 안에서 같은 구조를 이미 연구 수준으로 구현했다. 설계안의 차별점은 "CLO 위에서", "브랜드의 기존 자산과 기준으로" 동작한다는 점으로 좁혀서 다시 정의해야 한다.