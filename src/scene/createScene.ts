import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { myRoom } from '../data/room'
import { createRoom, updateWallVisibility } from './createRoom'

// Pixel Ratio 2로 설정
const MAX_PIXEL_RATIO = 2

// 방 가운데에서 가장 먼 모서리(약 4.1m)까지 들어가는 거리
const SHADOW_RANGE = 4.5

export function createScene(container: HTMLElement) {
  const width = container.clientWidth
  const height = container.clientHeight

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xbfdcf0) // 밤: 0x0b1026

  const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100)
  camera.position.set(-5, 4, 1)

  const renderer = new THREE.WebGLRenderer({ antialias: true})
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO))
  renderer.setSize(width, height)
  renderer.shadowMap.enabled = true
  container.appendChild(renderer.domElement)

  // 카메라 조작: 바닥 아래로 내려가지 않게 제한
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(0, 1, 0) // 방 가운데, 높이 1m를 바라봄
  controls.maxPolarAngle = Math.PI / 2 - 0.05 // 약 87도까지만 내려감
  controls.screenSpacePanning = false // 평행 이동은 수평 방향으로만
  controls.update()

  // 방 생성
  const room = createRoom(myRoom)
  scene.add(room)

  // 기본 조명: 추후 세부 조절
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.8) // 밤: 0.3
  scene.add(ambientLight)

  // 햇빛
  const directionalLight = new THREE.DirectionalLight(0xffffff, 5) // 밤(달빛): 0x9db8ff, 0.5
  directionalLight.position.set(3, 9, -9)
  directionalLight.castShadow = true
  directionalLight.shadow.mapSize.set(2048, 2048)
  directionalLight.shadow.normalBias = 0.02 // 창틀의 줄무늬 얼룩 방지

  // 그림자를 계산할 범위: 방 전체가 들어가게. 조명 거리가 바뀌어도 방을 벗어나지 않음
  const sunDistance = directionalLight.position.length()
  const shadowCamera = directionalLight.shadow.camera
  shadowCamera.left = -SHADOW_RANGE
  shadowCamera.right = SHADOW_RANGE
  shadowCamera.top = SHADOW_RANGE
  shadowCamera.bottom = -SHADOW_RANGE
  shadowCamera.near = sunDistance - SHADOW_RANGE
  shadowCamera.far = sunDistance + SHADOW_RANGE
  scene.add(directionalLight)

  // 천장 전등
  const ceilingLight = new THREE.PointLight(0xfff1e0, 2) // 밤: 6
  ceilingLight.position.set(0, 2.2, 0) // 방 가운데, 천장 바로 아래
  ceilingLight.castShadow = true
  ceilingLight.shadow.mapSize.set(1024, 1024) // 여섯 방향을 그리므로 햇빛보다 작게
  ceilingLight.shadow.normalBias = 0.02 // 벽의 줄무늬 얼룩 방지
  scene.add(ceilingLight)

  // 창 크기가 바뀌면 카메라 비율과 캔버스 크기를 함께 맞춤
  const handleResize = () => {
    const width = container.clientWidth
    const height = container.clientHeight

    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO))
    renderer.setSize(width, height)
  }
  window.addEventListener('resize', handleResize)

  renderer.setAnimationLoop(() => {
    updateWallVisibility(room, camera)
    renderer.render(scene, camera)
  })
  
  return () => {
    window.removeEventListener('resize', handleResize)
    renderer.setAnimationLoop(null)
    controls.dispose()
    room.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose()
        object.material.dispose()
      }
    })
    ceilingLight.dispose()
    directionalLight.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}