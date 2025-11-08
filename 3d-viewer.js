// 3D Model Loading Functions for Interactive Viewers

// Function to load OBJ file (mesh)
function loadOBJModel(canvasId, objPath) {
	const canvas = document.getElementById(canvasId);
	if (!canvas) {
		console.error('Canvas not found:', canvasId);
		return;
	}

	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0x1a1a1a); // Dark background
	
	const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
	const renderer = new THREE.WebGLRenderer({ 
		canvas: canvas, 
		antialias: true,
		alpha: false
	});
	renderer.setSize(280, 280);
	renderer.setPixelRatio(window.devicePixelRatio);

	const loader = new THREE.OBJLoader();
	loader.load(
		objPath,
		function (object) {
			console.log('OBJ loaded successfully:', objPath);
			
			// Apply proper materials to all meshes
			object.traverse((child) => {
				if (child.isMesh) {
					// Create a standard material with lighting
					child.material = new THREE.MeshStandardMaterial({ 
						color: 0xcccccc,
						metalness: 0.3,
						roughness: 0.7,
						flatShading: false,
						side: THREE.DoubleSide, // Render both sides
						transparent: false,
						opacity: 1.0
					});
					// Ensure geometry has normals
					if (!child.geometry.attributes.normal) {
						child.geometry.computeVertexNormals();
					}
				}
			});

			// Center and scale the object
			const box = new THREE.Box3().setFromObject(object);
			const center = box.getCenter(new THREE.Vector3());
			const size = box.getSize(new THREE.Vector3());
			
			object.position.sub(center);
			
			const maxDim = Math.max(size.x, size.y, size.z);
			if (maxDim > 0) {
				const scale = 2 / maxDim;
				object.scale.set(scale, scale, scale);
			}
			
			scene.add(object);
			
			// Auto-adjust camera to fit the object nicely
			const distance = maxDim > 0 ? (2 / Math.tan(Math.PI * camera.fov / 360)) * 0.3 : 5;
			camera.position.z = distance;
			
			console.log('OBJ mesh added to scene with proper materials, camera distance:', distance);
		},
		function (xhr) {
			console.log(objPath + ' ' + (xhr.loaded / xhr.total * 100) + '% loaded');
		},
		function (error) {
			console.error('Error loading OBJ:', objPath, error);
		}
	);

	// Improved lighting setup for OBJ
	const ambientLight = new THREE.AmbientLight(0x606060, 2.0); // Increased intensity
	scene.add(ambientLight);

	const directionalLight1 = new THREE.DirectionalLight(0xffffff, 1.2); // Increased intensity
	directionalLight1.position.set(1, 1, 1);
	scene.add(directionalLight1);

	const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.6); // Increased intensity
	directionalLight2.position.set(-1, -1, -1);
	scene.add(directionalLight2);

	const directionalLight3 = new THREE.DirectionalLight(0xffffff, 0.5); // Added third light
	directionalLight3.position.set(0, 1, -1);
	scene.add(directionalLight3);

	camera.position.z = 5;

	let isDragging = false;
	let previousMousePosition = { x: 0, y: 0 };
	let rotation = { x: 0, y: 0 };
	let autoRotate = true;
	let hasInteracted = false;
	
	// Show interaction hint with cursor changes
	canvas.style.cursor = 'grab';
	let hintInterval = setInterval(() => {
		if (!hasInteracted) {
			canvas.style.cursor = 'pointer';
			setTimeout(() => {
				if (!hasInteracted) canvas.style.cursor = 'grab';
			}, 1500);
		} else {
			clearInterval(hintInterval);
		}
	}, 4000);

	canvas.addEventListener('mousedown', (e) => {
		isDragging = true;
		hasInteracted = true;
		autoRotate = false;
		canvas.style.cursor = 'grabbing';
		previousMousePosition = { x: e.clientX, y: e.clientY };
	});

	canvas.addEventListener('mousemove', (e) => {
		if (isDragging) {
			const deltaX = e.clientX - previousMousePosition.x;
			const deltaY = e.clientY - previousMousePosition.y;
			rotation.y += deltaX * 0.01;
			rotation.x += deltaY * 0.01;
			previousMousePosition = { x: e.clientX, y: e.clientY };
		}
	});

	canvas.addEventListener('mouseup', () => {
		isDragging = false;
		canvas.style.cursor = 'grab';
	});

	canvas.addEventListener('mouseleave', () => {
		isDragging = false;
		canvas.style.cursor = 'grab';
	});

	canvas.addEventListener('wheel', (e) => {
		e.preventDefault();
		camera.position.z += e.deltaY * 0.01;
		camera.position.z = Math.max(1, Math.min(10, camera.position.z));
		hasInteracted = true;
		autoRotate = false;
	});

	function animate() {
		requestAnimationFrame(animate);
		
		// Auto-rotate when not interacting
		if (autoRotate && !isDragging) {
			rotation.y += 0.005;
		}
		
		scene.traverse((child) => {
			if (child.isMesh || child.isPoints) {
				child.rotation.x = rotation.x;
				child.rotation.y = rotation.y;
			}
		});
		renderer.render(scene, camera);
	}
	animate();
}

// Function to load PLY file (point cloud or mesh)
function loadPLYModel(canvasId, plyPath) {
	const canvas = document.getElementById(canvasId);
	if (!canvas) {
		console.error('Canvas not found:', canvasId);
		return;
	}

	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0x1a1a1a); // Dark background
	
	const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
	const renderer = new THREE.WebGLRenderer({ 
		canvas: canvas, 
		antialias: true,
		alpha: false
	});
	renderer.setSize(280, 280);
	renderer.setPixelRatio(window.devicePixelRatio);

	const loader = new THREE.PLYLoader();
	loader.load(
		plyPath,
		function (geometry) {
			console.log('PLY loaded successfully:', plyPath);
			
			let object;
			
			// Check if geometry has vertex colors
			const hasColors = geometry.hasAttribute('color');
			
			// Check if it's a mesh (has faces) or point cloud
			if (geometry.index !== null || geometry.attributes.position.count > 100000) {
				// It's a mesh or dense point cloud - use Points for point clouds
				const material = new THREE.PointsMaterial({
					size: 0.02,
					vertexColors: hasColors,
					color: hasColors ? 0xffffff : 0x00ff88,
					sizeAttenuation: true
				});
				object = new THREE.Points(geometry, material);
				console.log('Loaded as point cloud with', geometry.attributes.position.count, 'points');
			} else {
				// It's a mesh
				const material = new THREE.MeshStandardMaterial({
					vertexColors: hasColors,
					color: hasColors ? 0xffffff : 0x00ff88,
					metalness: 0.3,
					roughness: 0.7,
					flatShading: false
				});
				
				// Compute normals if not present
				if (!geometry.attributes.normal) {
					geometry.computeVertexNormals();
				}
				
				object = new THREE.Mesh(geometry, material);
				console.log('Loaded as mesh');
			}
			
			// Center and scale
			geometry.computeBoundingBox();
			if (geometry.boundingBox) {
				const center = geometry.boundingBox.getCenter(new THREE.Vector3());
				object.position.sub(center);
				
				const size = geometry.boundingBox.getSize(new THREE.Vector3());
				const maxDim = Math.max(size.x, size.y, size.z);
				if (maxDim > 0) {
					const scale = 2 / maxDim;
					object.scale.set(scale, scale, scale);
				}
				
				// Auto-adjust camera to fit the object nicely
				const distance = maxDim > 0 ? (2 / Math.tan(Math.PI * camera.fov / 360)) * 1.2 : 5;
				camera.position.z = distance;
				console.log('PLY camera distance:', distance);
			}
			
			scene.add(object);
			console.log('PLY added to scene');
		},
		function (xhr) {
			console.log(plyPath + ' ' + (xhr.loaded / xhr.total * 100) + '% loaded');
		},
		function (error) {
			console.error('Error loading PLY:', plyPath, error);
		}
	);

	// Improved lighting setup for PLY
	const ambientLight = new THREE.AmbientLight(0x606060, 2.0); // Increased intensity
	scene.add(ambientLight);

	const directionalLight1 = new THREE.DirectionalLight(0xffffff, 1.2); // Increased intensity
	directionalLight1.position.set(1, 1, 1);
	scene.add(directionalLight1);

	const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.6); // Increased intensity
	directionalLight2.position.set(-1, -1, -1);
	scene.add(directionalLight2);

	const directionalLight3 = new THREE.DirectionalLight(0xffffff, 0.5); // Added third light
	directionalLight3.position.set(0, 1, -1);
	scene.add(directionalLight3);

	camera.position.z = 5;

	let isDragging = false;
	let previousMousePosition = { x: 0, y: 0 };
	let rotation = { x: 0, y: 0 };
	let autoRotate = true;
	let hasInteracted = false;
	
	// Show interaction hint with cursor changes
	canvas.style.cursor = 'grab';
	let hintInterval = setInterval(() => {
		if (!hasInteracted) {
			canvas.style.cursor = 'pointer';
			setTimeout(() => {
				if (!hasInteracted) canvas.style.cursor = 'grab';
			}, 1500);
		} else {
			clearInterval(hintInterval);
		}
	}, 4000);

	canvas.addEventListener('mousedown', (e) => {
		isDragging = true;
		hasInteracted = true;
		autoRotate = false;
		canvas.style.cursor = 'grabbing';
		previousMousePosition = { x: e.clientX, y: e.clientY };
	});

	canvas.addEventListener('mousemove', (e) => {
		if (isDragging) {
			const deltaX = e.clientX - previousMousePosition.x;
			const deltaY = e.clientY - previousMousePosition.y;
			rotation.y += deltaX * 0.01;
			rotation.x += deltaY * 0.01;
			previousMousePosition = { x: e.clientX, y: e.clientY };
		}
	});

	canvas.addEventListener('mouseup', () => {
		isDragging = false;
		canvas.style.cursor = 'grab';
	});

	canvas.addEventListener('mouseleave', () => {
		isDragging = false;
		canvas.style.cursor = 'grab';
	});

	canvas.addEventListener('wheel', (e) => {
		e.preventDefault();
		camera.position.z += e.deltaY * 0.01;
		camera.position.z = Math.max(1, Math.min(10, camera.position.z));
		hasInteracted = true;
		autoRotate = false;
	});

	function animate() {
		requestAnimationFrame(animate);
		
		// Auto-rotate when not interacting
		if (autoRotate && !isDragging) {
			rotation.y += 0.005;
		}
		
		scene.traverse((child) => {
			if (child.isMesh || child.isPoints) {
				child.rotation.x = rotation.x;
				child.rotation.y = rotation.y;
			}
		});
		renderer.render(scene, camera);
	}
	animate();
}