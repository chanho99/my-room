# 🔧 Troubleshooting
> 개발 중 겪은 문제와 해결 과정을 기록

<br>

## 1. 햇빛 거리에 따라 벽과 천장으로 빛이 새는 문제

### 문제
- 햇빛(DirectionalLight)이 창문으로만 들어와야 하는데, 조명의 거리에 따라 다른 곳으로도 빛이 들어옴
- 가까울 때 `(1, 3, -3)`: 방 모서리에 뾰족한 빛이 번짐
- 멀 때 `(3, 9, -9)`: 천장과 벽이 뚫린 것처럼 방 대부분이 밝아짐

### 원인
- 그림자는 그림자 카메라의 `near`와 `far` 사이에 있는 물체만 계산함
- 조명 위치를 바꾸면서 `near = 0.5`, `far = 12`는 그대로 두어 방이 범위를 벗어남

| 조명 위치 | 조명에서 잰 깊이 | 벗어난 범위 | 결과 |
|---|---|---|---|
| (1, 3, -3) | 방 모서리까지 약 0.41 | `near`보다 가까움 | 모서리가 빛을 막지 못함 |
| (3, 9, -9) | 방 가운데까지 약 13.1 | `far`보다 멂 | 범위 밖은 그림자가 없는 것으로 처리됨 |

### 해결
- `near`와 `far`를 고정하지 않고 조명 거리에 맞춰 계산

```ts
const SHADOW_RANGE = 4.5 // 방 가운데에서 가장 먼 모서리(약 4.1m)까지 들어가는 거리

const sunDistance = directionalLight.position.length()
shadowCamera.near = sunDistance - SHADOW_RANGE
shadowCamera.far = sunDistance + SHADOW_RANGE
```

- `(3, 9, -9)`에서 여러 방향으로 돌려 보며 창문으로만 빛이 들어오는 것을 확인

### 배운 점
- DirectionalLight의 밝기는 거리와 관계없지만, 그림자를 계산하는 범위는 조명 위치를 기준으로 정해짐
- 조명 위치를 바꾸면 그림자 카메라의 범위도 함께 확인해야 함
- `CameraHelper`로 그림자 카메라의 범위를 눈으로 볼 수 있음
- 실행 중에 `near`, `far`를 바꾸면 `updateProjectionMatrix()`를 호출해야 함
