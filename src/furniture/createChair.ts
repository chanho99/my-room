import * as THREE from 'three'

const SEAT_HEIGHT = 0.45
const SEAT_THICKNESS = 0.05
const BACK_THICKNESS = 0.04
const LEG_RADIUS = 0.02

export function createChair(width: number, depth: number, height: number, color: number) {
  const chair = new THREE.Group()
  const material = new THREE.MeshStandardMaterial({ color })

  // 앉는 판
  const seat = new THREE.Mesh(new THREE.BoxGeometry(width, SEAT_THICKNESS, depth), material)
  seat.position.y = SEAT_HEIGHT - SEAT_THICKNESS / 2
  chair.add(seat)

  // 등받이
  const backHeight = height - SEAT_HEIGHT
  const back = new THREE.Mesh(new THREE.BoxGeometry(width, backHeight, BACK_THICKNESS), material)
  back.position.set(0, SEAT_HEIGHT + backHeight / 2, -depth / 2 + BACK_THICKNESS / 2)
  chair.add(back)

  // 다리 4개: 같은 geometry를 함께 사용
  const legHeight = SEAT_HEIGHT - SEAT_THICKNESS
  const legGeometry = new THREE.CylinderGeometry(LEG_RADIUS, LEG_RADIUS, legHeight)
  const legX = width / 2 - LEG_RADIUS
  const legZ = depth / 2 - LEG_RADIUS

  for (const x of [-legX, legX]) {
    for (const z of [-legZ, legZ]) {
      const leg = new THREE.Mesh(legGeometry, material)
      leg.position.set(x, legHeight / 2, z)
      chair.add(leg)
    }
  }

  return chair
}
