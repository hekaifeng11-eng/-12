import * as THREE from 'three';
import {
  curveVertexShader,
  curveFragmentShader,
  outerGlowFragmentShader,
  edgeVertexShader,
  edgeFragmentShader,
  cubeFaceVertexShader,
  cubeFaceFragmentShader,
  connectionVertexShader,
  connectionFragmentShader,
  createCurveUniforms,
  createOuterGlowUniforms,
  createEdgeUniforms,
  createCubeFaceUniforms,
  createConnectionUniforms,
  GOLD_COLOR,
  GOLD_EMISSIVE,
  BRIGHT_GOLD,
} from '../shaders/curveShaders';

export function createBezierCurve(
  start: THREE.Vector3,
  control1: THREE.Vector3,
  control2: THREE.Vector3,
  end: THREE.Vector3
): THREE.CubicBezierCurve3 {
  return new THREE.CubicBezierCurve3(start, control1, control2, end);
}

export function createGlowCurve(
  curve: THREE.CubicBezierCurve3,
  radius: number = 0.002,
  segments: number = 400
): THREE.Mesh {
  const geometry = new THREE.TubeGeometry(curve, segments, radius, 8, false);
  const material = new THREE.ShaderMaterial({
    vertexShader: curveVertexShader,
    fragmentShader: curveFragmentShader,
    uniforms: createCurveUniforms(GOLD_COLOR, 0, 3.0, 3.0),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(geometry, material);
}

export function createGlowCurveOuter(
  curve: THREE.CubicBezierCurve3,
  radius: number = 0.006,
  segments: number = 400
): THREE.Mesh {
  const geometry = new THREE.TubeGeometry(curve, segments, radius, 8, false);
  const material = new THREE.ShaderMaterial({
    vertexShader: curveVertexShader,
    fragmentShader: outerGlowFragmentShader,
    uniforms: createOuterGlowUniforms(BRIGHT_GOLD, 0),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(geometry, material);
}

// Create energy connection between two points
export function createConnectionLine(
  start: THREE.Vector3,
  end: THREE.Vector3,
  radius: number = 0.002,
  segments: number = 100
): THREE.Mesh {
  const curve = new THREE.LineCurve3(start, end);
  const geometry = new THREE.TubeGeometry(curve, segments, radius, 8, false);
  const material = new THREE.ShaderMaterial({
    vertexShader: connectionVertexShader,
    fragmentShader: connectionFragmentShader,
    uniforms: createConnectionUniforms(BRIGHT_GOLD, 1),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(geometry, material);
}

export interface EnhancedCubeParts {
  faceMesh: THREE.Mesh;
  edges: THREE.LineSegments;
  innerLines: THREE.LineSegments[];
  cornerMeshes: THREE.Mesh[];
  centerMarkers: THREE.Mesh[];
}

export function createEnhancedCube(): THREE.Group & EnhancedCubeParts {
  const group = new THREE.Group() as THREE.Group & EnhancedCubeParts;
  const size = 0.8;

  // Main outer edges with custom shader
  const edgePositions = [
    [-0.4, -0.4, -0.4], [0.4, -0.4, -0.4],
    [0.4, -0.4, -0.4], [0.4, -0.4, 0.4],
    [0.4, -0.4, 0.4], [-0.4, -0.4, 0.4],
    [-0.4, -0.4, 0.4], [-0.4, -0.4, -0.4],
    [-0.4, 0.4, -0.4], [0.4, 0.4, -0.4],
    [0.4, 0.4, -0.4], [0.4, 0.4, 0.4],
    [0.4, 0.4, 0.4], [-0.4, 0.4, 0.4],
    [-0.4, 0.4, 0.4], [-0.4, 0.4, -0.4],
    [-0.4, -0.4, -0.4], [-0.4, 0.4, -0.4],
    [0.4, -0.4, -0.4], [0.4, 0.4, -0.4],
    [0.4, -0.4, 0.4], [0.4, 0.4, 0.4],
    [-0.4, -0.4, 0.4], [-0.4, 0.4, 0.4],
  ];

  const edgeGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(edgePositions.flat());
  const edgeIndices = new Float32Array(edgePositions.length / 2);

  for (let i = 0; i < edgeIndices.length; i++) {
    edgeIndices[i] = i;
  }

  edgeGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  edgeGeometry.setAttribute('edgeIndex', new THREE.BufferAttribute(edgeIndices, 1));

  const edgeMaterial = new THREE.ShaderMaterial({
    vertexShader: edgeVertexShader,
    fragmentShader: edgeFragmentShader,
    uniforms: createEdgeUniforms(BRIGHT_GOLD, 1),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
  group.add(edges);

  // Multiple inner layers for depth - using array to track all inner lines
  const innerLinesArray: THREE.LineSegments[] = [];

  const innerGeo1 = new THREE.BoxGeometry(size * 0.55, size * 0.55, size * 0.55);
  const innerEdges1 = new THREE.EdgesGeometry(innerGeo1);
  const innerMaterial1 = new THREE.LineBasicMaterial({
    color: GOLD_EMISSIVE,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
  });
  const innerLines1 = new THREE.LineSegments(innerEdges1, innerMaterial1);
  group.add(innerLines1);
  innerLinesArray.push(innerLines1);

  const innerGeo2 = new THREE.BoxGeometry(size * 0.35, size * 0.35, size * 0.35);
  const innerEdges2 = new THREE.EdgesGeometry(innerGeo2);
  const innerMaterial2 = new THREE.LineBasicMaterial({
    color: BRIGHT_GOLD,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
  });
  const innerLines2 = new THREE.LineSegments(innerEdges2, innerMaterial2);
  group.add(innerLines2);
  innerLinesArray.push(innerLines2);

  // Third inner layer for more depth
  const innerGeo3 = new THREE.BoxGeometry(size * 0.2, size * 0.2, size * 0.2);
  const innerEdges3 = new THREE.EdgesGeometry(innerGeo3);
  const innerMaterial3 = new THREE.LineBasicMaterial({
    color: 0xffeebb,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
  });
  const innerLines3 = new THREE.LineSegments(innerEdges3, innerMaterial3);
  group.add(innerLines3);
  innerLinesArray.push(innerLines3);

  // Custom shader face mesh with metallic feel and circuit patterns
  const faceGeometry = new THREE.BoxGeometry(size, size, size);
  const faceMaterial = new THREE.ShaderMaterial({
    vertexShader: cubeFaceVertexShader,
    fragmentShader: cubeFaceFragmentShader,
    uniforms: createCubeFaceUniforms(GOLD_COLOR, 0.85),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const faceMesh = new THREE.Mesh(faceGeometry, faceMaterial);
  group.add(faceMesh);

  // Enhanced corners - octahedron shape for more tech feel
  const cornerGeo = new THREE.OctahedronGeometry(0.025, 0);
  const cornerMeshes: THREE.Mesh[] = [];

  const corners = [
    [-1, -1, -1], [-1, -1, 1], [-1, 1, -1], [-1, 1, 1],
    [1, -1, -1], [1, -1, 1], [1, 1, -1], [1, 1, 1],
  ];

  corners.forEach(([x, y, z]) => {
    const cornerMat = new THREE.MeshBasicMaterial({
      color: BRIGHT_GOLD,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    const corner = new THREE.Mesh(cornerGeo, cornerMat);
    corner.position.set(x * size * 0.5, y * size * 0.5, z * size * 0.5);
    group.add(corner);
    cornerMeshes.push(corner);
  });

  // Add face center markers
  const faceCenters = [
    [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0],
  ];
  const centerMarkerGeo = new THREE.OctahedronGeometry(0.015, 0);
  const centerMarkers: THREE.Mesh[] = [];

  faceCenters.forEach(([x, y, z]) => {
    const centerMarkerMat = new THREE.MeshBasicMaterial({
      color: GOLD_EMISSIVE,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const marker = new THREE.Mesh(centerMarkerGeo, centerMarkerMat);
    marker.position.set(x * size * 0.5, y * size * 0.5, z * size * 0.5);
    group.add(marker);
    centerMarkers.push(marker);
  });

  // Add edge midpoint markers for more detail
  const edgeMidpoints = [
    [0, -1, -1], [0, 1, -1], [0, -1, 1], [0, 1, 1],
    [-1, 0, -1], [1, 0, -1], [-1, 0, 1], [1, 0, 1],
    [-1, -1, 0], [1, -1, 0], [-1, 1, 0], [1, 1, 0],
  ];
  const midpointGeo = new THREE.OctahedronGeometry(0.008, 0);

  edgeMidpoints.forEach(([x, y, z]) => {
    const midpointMat = new THREE.MeshBasicMaterial({
      color: 0xffcc66,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const midpoint = new THREE.Mesh(midpointGeo, midpointMat);
    midpoint.position.set(x * size * 0.5, y * size * 0.5, z * size * 0.5);
    group.add(midpoint);
    centerMarkers.push(midpoint);
  });

  group.faceMesh = faceMesh;
  group.edges = edges;
  group.innerLines = innerLinesArray;
  group.cornerMeshes = cornerMeshes;
  group.centerMarkers = centerMarkers;

  return group;
}
