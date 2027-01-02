export type Opening = {
  type: 'door' | 'window'
  wall: 'north' | 'south' | 'east' | 'west'
  offset: number // 방 안에서 벽을 볼 때 왼쪽 끝부터의 거리
  width: number
  height: number
  bottom: number // 바닥부터 구멍 아래까지의 높이
}

// 벽에 고정된 가구
export type BuiltIn = {
  name: string
  wall: 'north' | 'south' | 'east' | 'west'
  offset: number // 방 안에서 벽을 볼 때 왼쪽 끝부터의 거리
  width: number
  depth: number // 벽 중심에서 방 안쪽으로 나온 거리. 벽 속 0.05 포함
  bottom: number // 바닥부터 가구 아래까지의 높이
  height?: number // 생략하면 천장까지
  color: number
}

// 바닥에 놓는 가구. 벽이 숨겨져도 계속 보임
export type Furniture = {
  name: string
  type?: 'chair' // 생략하면 상자로 만듦
  position: [number, number] // 가구 중심의 x, z
  rotation?: number // y축 회전(라디안). 생략하면 0
  width: number
  depth: number
  height: number
  color: number
}

export type Room = {
  id: string
  name: string
  width: number
  depth: number
  height: number
  position: [number, number]
  openings: Opening[]
  builtIns: BuiltIn[]
  furniture: Furniture[]
}

export const myRoom: Room = {
  id: 'my-room',
  name: '내 방',
  width: 4,
  depth: 5,
  height: 2.4,
  position: [0, 0],
  openings: [
    { type: 'window', wall: 'north', offset: 1, width: 2, height: 1.3, bottom: 1 },
    { type: 'door', wall: 'south', offset: 1, width: 1, height: 2.3, bottom: 0 }
  ],
  builtIns: [
    { name: '옷장', wall: 'east', offset: 0, width: 2, depth: 0.8, bottom: 0, color: 0xe3ddd2 },
    { name: '책상', wall: 'east', offset: 2, width: 1, depth: 0.8, bottom: 0.8, height: 0.05, color: 0xa47148 },
    { name: '책상 윗수납장', wall: 'east', offset: 2, width: 1, depth: 0.8, bottom: 1.8, color: 0xe3ddd2 },
    { name: '수납장', wall: 'east', offset: 3, width: 1, depth: 0.8, bottom: 0, color: 0xd3cbbd },
    { name: '윗수납장', wall: 'east', offset: 4, width: 1, depth: 0.8, bottom: 1.8, color: 0xe3ddd2 },
    { name: '냉장실', wall: 'east', offset: 4.025, width: 0.9, depth: 0.78, bottom: 0, height: 1, color: 0xc9ced2 },
    { name: '냉동실', wall: 'east', offset: 4.025, width: 0.9, depth: 0.78, bottom: 1.02, height: 0.73, color: 0xc9ced2 },
    { name: 'TV', wall: 'south', offset: 2.5, width: 1, depth: 0.1, bottom: 1, height: 0.56, color: 0x1a1a1a },
    { name: 'TV 선반', wall: 'south', offset: 2.5, width: 1, depth: 0.45, bottom: 0.25, height: 0.5, color: 0xa47148 },
  ],
  furniture: [
    { name: '침대', position: [-1.45, -1.45], width: 1, depth: 2, height: 0.5, color: 0x9fb3c8 },
    { name: '의자', type: 'chair', position: [1.175, 0], rotation: Math.PI / 2, width: 0.45, depth: 0.45, height: 0.9, color: 0x6b7280 },
  ],
}