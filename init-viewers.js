// Initialize 3D viewers when page loads
document.addEventListener('DOMContentLoaded', function() {
	// Load your 3D models
	loadOBJModel('viewer1', 'models/GT2_0.obj');
	loadPLYModel('viewer2', 'models/7X7M+CXC.ply');
});
