import * as THREE from 'three'
import type { BuiltIn, Opening, Room } from '../data/room'
import { createChair } from '../furniture/createChair'

const FLOOR_THICKNESS = 0.1
const WALL_THICKNESS = 0.1
const DOOR_THICKNESS = 0.04
const GLASS_THICKNESS = 0.02
const CEILING_THICKNESS = 0.1

// 천장 전등 모양. 빛(PointLight)의 위치는 createScene.ts에서 따로 정함
const LAMP_RADIUS = 0.25
const LAMP_THICKNESS = 0.05
const LAMP_Y = 2.37 // 바닥부터 전등 중심까지의 높이
const LAMP_COLOR = 0xffffff

function addBox(
  parent: THREE.Group,
  size: { width: number; height: number; depth: number },
  x: number,
  y: number,
  material: THREE.Material,
  z = 0,
) {
  if (size.width < 0.001 || size.height < 0.001) return

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(size.width, size.height, size.depth),
    material,
  )
  mesh.position.set(x, y, z)
  parent.add(mesh)
}

function addWallPieces(
  parent: THREE.Group,
  W: number, // 벽 너비
  H: number, // 벽 높이
  o: Opening,
  extra: number, // 모서리를 메우려고 양 끝에 더하는 길이
  material: THREE.Material,
) {
  const depth = WALL_THICKNESS
  const leftWidth = o.offset + extra
  const rightWidth = W - o.offset - o.width + extra
  const topHeight = H - o.bottom - o.height
  const centerX = -W / 2 + o.offset + o.width / 2

  // 왼쪽, 오른쪽, 아래, 위
  addBox(parent, { width: leftWidth, height: H, depth }, -W / 2 - extra + leftWidth / 2, H / 2, material)
  addBox(parent, { width: rightWidth, height: H, depth }, W / 2 + extra - rightWidth / 2, H / 2, material)
  addBox(parent, { width: o.width, height: o.bottom, depth }, centerX, o.bottom / 2, material)
  addBox(parent, { width: o.width, height: topHeight, depth }, centerX, H - topHeight / 2, material)
}

function addBuiltIn(
  parent: THREE.Group,
  W: number, // 벽 너비
  H: number, // 벽 높이
  item: BuiltIn,
) {
  const wallSurface = WALL_THICKNESS / 2 // 벽 중심에서 안쪽 면까지의 거리
  const left = Math.max(-W / 2 + item.offset, -W / 2 + wallSurface)
  const right = Math.min(-W / 2 + item.offset + item.width, W / 2 - wallSurface)
  const height = item.height ?? H - item.bottom

  addBox(
    parent,
    { width: right - left, height, depth: item.depth - wallSurface },
    (left + right) / 2,
    item.bottom + height / 2,
    new THREE.MeshStandardMaterial({ color: item.color, shadowSide: THREE.FrontSide }),
    (wallSurface + item.depth) / 2,
  )
}

export function createRoom(room: Room) {
  const group = new THREE.Group()

  const floor = new THREE.Mesh(
    // 벽 바깥면까지 덮음
    new THREE.BoxGeometry(
      room.width + WALL_THICKNESS,
      FLOOR_THICKNESS,
      room.depth + WALL_THICKNESS,
    ),
    new THREE.MeshStandardMaterial({ color: 0xb08968 }),
  )
  floor.position.y = -FLOOR_THICKNESS / 2 // 윗면이 y = 0에 오도록
  group.add(floor)

  // 북쪽, 남쪽 벽을 벽 두께의 절반씩 늘려 네 모서리를 메움
  const corner = WALL_THICKNESS / 2
  const walls = [
    { name: 'north', length: room.width, extra: corner, rotation: 0, x: 0, z: -room.depth / 2 },
    { name: 'south', length: room.width, extra: corner, rotation: Math.PI, x: 0, z: room.depth / 2 },
    { name: 'east', length: room.depth, extra: 0, rotation: -Math.PI / 2, x: room.width / 2, z: 0 },
    { name: 'west', length: room.depth, extra: 0, rotation: Math.PI / 2, x: -room.width / 2, z: 0 },
  ]

  for (const wall of walls) {
    const wallGroup = new THREE.Group()
    wallGroup.name = wall.name

    // 벽마다 따로 숨기므로 재질도 벽마다 만듦
    const wallMaterial = new THREE.MeshStandardMaterial({
      color: 0xf3ead7,
      shadowSide: THREE.FrontSide, // 빛을 받는 바깥 면에서 막아 틈으로 새지 않게
    })
    const doorMaterial = new THREE.MeshStandardMaterial({ color: 0x8b5e3c })
    const glassMaterial = new THREE.MeshStandardMaterial({
      color: 0xa8d8f0,
      transparent: true, // 이 값이 있어야 opacity가 적용됨
      opacity: 0.3,
    })

    const opening = room.openings.find((o) => o.wall === wall.name)

    if (opening) {
      addWallPieces(wallGroup, wall.length, room.height, opening, wall.extra, wallMaterial)

      const isDoor = opening.type === 'door'
      addBox(
        wallGroup,
        {
          width: opening.width,
          height: opening.height,
          depth: isDoor ? DOOR_THICKNESS : GLASS_THICKNESS,
        },
        -wall.length / 2 + opening.offset + opening.width / 2,
        opening.bottom + opening.height / 2,
        isDoor ? doorMaterial : glassMaterial,
      )
    } else {
      // 빈 벽
      addBox(
        wallGroup,
        { width: wall.length + wall.extra * 2, height: room.height, depth: WALL_THICKNESS },
        0,
        room.height / 2,
        wallMaterial,
      )
    }

    // 벽 그룹에 넣어서 벽과 함께 숨겨지게 함
    for (const item of room.builtIns) {
      if (item.wall === wall.name) addBuiltIn(wallGroup, wall.length, room.height, item)
    }

    wallGroup.rotation.y = wall.rotation
    wallGroup.position.set(wall.x, 0, wall.z)
    group.add(wallGroup)
  }

  // 천장: 벽과 같은 방식으로 숨기려고 로컬 +z가 방 안쪽(아래)을 향하게 회전
  const ceiling = new THREE.Group()
  ceiling.name = 'ceiling'
  ceiling.rotation.x = Math.PI / 2
  ceiling.position.y = room.height + CEILING_THICKNESS / 2
  addBox(
    ceiling,
    {
      width: room.width + WALL_THICKNESS,
      height: room.depth + WALL_THICKNESS,
      depth: CEILING_THICKNESS,
    },
    0,
    0,
    new THREE.MeshStandardMaterial({ color: 0xffffff, shadowSide: THREE.FrontSide }),
  )

  // 천장 그룹에 넣어서 천장과 함께 숨겨지게 함
  const lamp = new THREE.Mesh(
    new THREE.CylinderGeometry(LAMP_RADIUS, LAMP_RADIUS, LAMP_THICKNESS),
    new THREE.MeshBasicMaterial({ color: LAMP_COLOR }), // 조명과 관계없이 항상 밝게 보임
  )
  lamp.name = 'lamp'
  lamp.rotation.x = Math.PI / 2 // 천장 그룹이 회전되어 있어 원기둥도 함께 눕힘
  lamp.position.z = ceiling.position.y - LAMP_Y // 천장 그룹의 +z는 아래쪽
  ceiling.add(lamp)
  group.add(ceiling)

  // 바닥에 놓는 가구
  for (const item of room.furniture) {
    const [x, z] = item.position
    let itemGroup: THREE.Group

    if (item.type === 'chair') {
      itemGroup = createChair(item.width, item.depth, item.height, item.color)
    } else {
      itemGroup = new THREE.Group()
      addBox(
        itemGroup,
        { width: item.width, height: item.height, depth: item.depth },
        0,
        item.height / 2,
        new THREE.MeshStandardMaterial({ color: item.color }),
      )
    }

    itemGroup.name = item.name
    itemGroup.position.set(x, 0, z)
    itemGroup.rotation.y = item.rotation ?? 0
    group.add(itemGroup)
  }

  // 유리를 뺀 모든 물체가 그림자를 만들고 받음
  group.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.castShadow = !object.material.transparent
      object.receiveShadow = true
    }
  })
  lamp.castShadow = false // 전등이 자기 빛을 가리지 않게

  return group
}

const WALL_NAMES = ['north', 'south', 'east', 'west', 'ceiling']

// 카메라가 벽이나 천장의 바깥쪽에 있으면 화면에서만 숨김. 그림자는 계속 만듦
export function updateWallVisibility(room: THREE.Group, camera: THREE.Camera) {
  for (const wall of room.children) {
    if (!WALL_NAMES.includes(wall.name)) continue

    // 벽을 기준으로 본 카메라 위치. 벽의 로컬 +z가 방 안쪽
    const cameraInWall = wall.worldToLocal(camera.position.clone())
    const isInside = cameraInWall.z > 0

    wall.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.material.colorWrite = isInside // 화면에 색을 그릴지
        object.material.depthWrite = isInside // 뒤에 있는 물체를 가릴지
      }
    })
  }
}