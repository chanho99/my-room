# 📒 Notes
> 3D 그래픽스 기초 개념 정리

<br>

## 상자 하나 띄우기

### 질문
- Scene, Camera, Renderer는 각각 무엇을 하나?

### 답
- Scene은 물체와 조명을 놓는 3D 공간
- Camera는 어디서, 얼마나 넓게 볼지 결정
- Renderer는 카메라에 보이는 모습을 2D로 그림

<br>

## 이동·회전·크기 변환

### 질문
- 순서를 바꾸면 왜 결과가 달라지나?

### 답
- 각 변환은 수학적으로 행렬이고, 행렬은 곱하는 순서를 바꾸면 결과가 달라짐
- 회전과 크기 변환은 원점을 기준으로 일어남
- three.js에서는 **크기 → 회전 → 이동** 순서로 고정
- `최종 위치 = 이동 x 회전 x 크기 x 원래 점`

<br>

## Group으로 묶기

### 질문
- 부모를 움직이면 자식은 왜 함께 움직이나?
- 로컬 좌표와 월드 좌표의 차이는?

### 답
- 로컬 좌표는 부모를 기준으로 하는 좌표
- 월드 좌표는 전체의 원점을 기준으로 하는 좌표
- 부모의 변환을 자식에게도 곱함
- `자식의 월드 변환 = 부모의 월드 변환 x 자식의 로컬 변환`
```javascript
const desk = new THREE.Group()
desk.position.set(3, 0, 0)

lamp.position.set(1, 1, 0)  // desk 기준 (로컬)
desk.add(lamp)
scene.add(desk)
```

<br>

## PerspectiveCamera

### 질문
- fov, aspect, near, far를 바꾸면 무엇이 달라지나?

### 답
- fov 세로 시야각
- aspect 가로 ÷ 세로 비율
- near 보이는 가장 가까운 거리
- far 보이는 가장 먼 거리
- `보이는 높이 = 2 × 거리 × tan(fov ÷ 2)`
- `보이는 너비 = 보이는 높이 × aspect`

<br>

## 조명과 재질

### 질문
- AmbientLight, DirectionalLight, PointLight의 차이는?
- roughness와 metalness는?

### 답
- AmbientLight 모든 곳을 똑같이 비춤
- DirectionalLight 한 방향으로 나란히
- PointLight 한 점에서 사방으로 (거리 제곱에 반비례)
- roughness 거칠기 (유리 → 벽지)
- metalness 금속성 (비금속 → 금속)

<br>

## 그림자

### 질문
- 그림자 맵은 어떻게 만들어지나?
- 그림자가 깨지거나 얼룩지는 이유는?

### 답
- 조명 시점에서 가장 가까운 면까지의 거리만 이미지 저장
- 카메라 시점에서 그림자 맵의 값과 비교
- `점까지의 거리 > 저장된 거리 → 앞에 뭔가 있음 → 그림자`
- `점까지의 거리 ≈ 저장된 거리 → 가리는 것 없음 → 빛을 받음`

```javascript
// 켜는 방법

renderer.shadowMap.enabled = true    // 렌더러
light.castShadow = true             // 조명
desk.castShadow = true              // 그림자를 만드는 Mesh
floor.receiveShadow = true          // 그림자가 그려지는 Mesh
```

- 계단 현상
  - 그림자 맵 한 칸이 너무 넓은 곳을 담당
  - `mapSize`를 키우거나 그림자 카메라 범위를 좁힘
- 표면 얼룩
  - 깊이를 칸 단위로 저장한 오차
  - `bias`나 `normalBias`를 조금 줌
- 그림자 잘림
  - `light.shadow.camera` 범위를 넓힘

<br>

- bias
  - 그림자인지 판단할 때 거리 비교에 주는 여유값. 조명마다 정함
  - bias가 너무 작으면 표면에 얼룩, 너무 크면 그림자가 떨어져 보임