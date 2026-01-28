import { Engine, Scene, ArcRotateCamera, HemisphericLight, DirectionalLight, Vector3, Mesh, Color3, Color4, StandardMaterial, MeshBuilder } from '@babylonjs/core';
import { CabinetBuilder } from './CabinetBuilder';
import { KitchenConfig } from '../models/KitchenConfig';

export class CabinetScene {
  private engine: Engine;
  private scene: Scene;
  private canvas: HTMLCanvasElement;
  private camera: ArcRotateCamera;
  private cabinetBuilder: CabinetBuilder;
  private cabinetMeshes: Mesh[] = [];
  private benchtopMesh: Mesh | null = null;
  private wallMesh: Mesh | null = null;
  private wallMaterial: StandardMaterial | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.engine = new Engine(canvas, true);
    this.scene = new Scene(this.engine);
    
    // Set clear color for better visibility (light grey background)
    this.scene.clearColor = new Color4(0.9, 0.9, 0.9, 1.0);
    
    // Create locked camera (no controls attached for fixed angle)
    // Better angle to see cabinets: view from front-right at eye level
    this.camera = new ArcRotateCamera(
      'camera',
      Math.PI / 6,  // alpha (horizontal angle) - view from front-right
      Math.PI / 2.5, // beta (vertical angle) - eye level view
      4,            // radius (distance) - closer to see details
      Vector3.Zero(),
      this.scene
    );
    this.camera.setTarget(new Vector3(0, 0.45, -0.3)); // Target at cabinet center
    
    // Set zoom limits to allow closer zoom without going through objects
    this.camera.lowerRadiusLimit = 0.5; // Can zoom in to 0.5 units
    this.camera.upperRadiusLimit = 20; // Can zoom out to 20 units
    this.camera.minZ = 0.01; // Minimum distance from camera to objects
    this.camera.maxZ = 100; // Maximum render distance
    
    // Reduce zoom sensitivity - smaller increments per scroll
    this.camera.wheelPrecision = 50; // Higher value = less sensitive (default is usually 100)
    this.camera.wheelDeltaPercentage = 0.01; // 1% change per scroll instead of default
    
    // Enable camera controls for 360-degree viewing
    this.camera.attachControl(this.canvas, true);
    
    // Create simple lighting - add directional light for better visibility
    const hemiLight = new HemisphericLight('hemiLight', new Vector3(0, 1, 0), this.scene);
    hemiLight.intensity = 0.7;
    
    // Add directional light from front-left to create shadows and depth
    const dirLight = new DirectionalLight('dirLight', new Vector3(-1, -1, -0.5), this.scene);
    dirLight.intensity = 0.5;
    
    // Create ground plane using MeshBuilder (more reliable)
    const ground = MeshBuilder.CreateGround('ground', { width: 10, height: 10 }, this.scene);
    const groundMaterial = new StandardMaterial('groundMaterial', this.scene);
    groundMaterial.diffuseColor = new Color3(0.8, 0.8, 0.8);
    ground.material = groundMaterial;
    ground.position.y = -0.05;
    
    // Create wall plane (back wall) - positioned behind cabinets using MeshBuilder
    this.wallMesh = MeshBuilder.CreatePlane('wall', { width: 4, height: 3 }, this.scene);
    this.wallMaterial = new StandardMaterial('wallMaterial', this.scene);
    this.wallMaterial.diffuseColor = new Color3(0.95, 0.95, 0.95); // Default white
    this.wallMesh.material = this.wallMaterial;
    this.wallMesh.position.z = -0.6; // Behind cabinets (cabinet back is at -0.6m)
    this.wallMesh.position.y = 1.5; // Center wall vertically
    this.wallMesh.rotation.y = Math.PI;
    
    this.cabinetBuilder = new CabinetBuilder(this.scene);
    
    // Start render loop
    this.engine.runRenderLoop(() => {
      this.scene.render();
    });
    
    // Handle window resize
    window.addEventListener('resize', () => {
      this.engine.resize();
    });
  }

  /**
   * Updates the 3D scene based on KitchenConfig.
   * 
   * IMPORTANT: This draws cabinets based on the CONFIG, not the quote.
   * The quote is calculated separately and does not affect the drawing.
   * 
   * Flow:
   * 1. User inputs cabinet dimensions → KitchenConfig created
   * 2. This method is called → Draws 3D preview immediately
   * 3. Later, same config is sent to backend → Quote calculated
   * 4. Quote is displayed → But 3D preview stays the same
   * 
   * @param config - Kitchen configuration with cabinet dimensions in mm
   */
  updateKitchen(config: KitchenConfig) {
    // Clear existing cabinets
    this.cabinetMeshes.forEach(mesh => mesh.dispose());
    this.cabinetMeshes = [];
    if (this.benchtopMesh) {
      this.benchtopMesh.dispose();
      this.benchtopMesh = null;
    }
    
    // Clear existing handles and labels
    this.cabinetBuilder.clearHandles();
    this.cabinetBuilder.clearDimensionLabels();
    
    // Update materials based on style selection
    this.cabinetBuilder.setFinishColor(config.style.finish);
    this.cabinetBuilder.setBenchtopColor(config.style.benchtop);
    this.setWallColor(config.style.wallColor);
    
    // Standard cabinet dimensions (fixed for all cabinets)
    const cabinetDepth = 600; // mm - standard depth
    const cabinetHeight = 900; // mm - standard height
    
    // Calculate starting position (centered on run length)
    // Convert mm to meters for Babylon.js (uses meters as unit)
    const totalRunLength = config.run.length / 1000; // Convert mm to meters
    const startX = -totalRunLength / 2; // Start from left side (centered)
    
    let currentX = startX; // Track position as we place cabinets
    
    // Validate that we have cabinets to draw
    if (!config.cabinets || config.cabinets.length === 0) {
      console.warn('No cabinets to draw');
      return;
    }
    
    // Create each cabinet from the config
    // Each cabinet's width comes from user input (config.cabinets[].width)
    config.cabinets.forEach((cabinet, index) => {
      const widthM = cabinet.width / 1000; // Convert mm to meters
      
      // Calculate position: center of this cabinet box
      // Position cabinets against the wall (negative Z)
      const position = new Vector3(
        currentX + widthM / 2, // X: center of cabinet (start + half width)
        cabinetHeight / 2000,   // Y: half height (0.45m) - center of cabinet
        -0.3                    // Z: positioned against wall (cabinet depth is 0.6m, so center at -0.3m)
      );
      
      // Create the cabinet mesh (simple box)
      // Dimensions: width (from config), depth (600mm fixed), height (900mm fixed)
      const cabinetMesh = this.cabinetBuilder.createCabinet(
        cabinet.width,    // Width in mm (from user input)
        cabinetDepth,     // Depth in mm (fixed)
        cabinetHeight,    // Height in mm (fixed)
        position,         // 3D position
        config.style.handle // Handle type
      );
      
      this.cabinetMeshes.push(cabinetMesh);
      
      // Move to next position for next cabinet
      // Add small gap (2mm) between cabinets for visual separation
      currentX += widthM + 0.002;
    });
    
    console.log(`Created ${this.cabinetMeshes.length} cabinets`);
    
    // Create benchtop (spans entire run length)
    // Position benchtop centered on the run, on top of cabinets
    const benchtopPosition = new Vector3(0, 0, -0.3); // Same Z as cabinets
    this.benchtopMesh = this.cabinetBuilder.createBenchtop(
      config.run.length,        // Length in mm (from user input)
      cabinetDepth + 50,         // Depth: cabinet depth + 50mm overhang
      benchtopPosition           // Will be positioned on top of cabinets
    );
    
    // Create benchtop length dimension
    const benchtopTopY = cabinetHeight / 1000 + 0.04; // Top of benchtop (900mm + 40mm)
    const benchtopFrontZ = benchtopPosition.z + 0.3 + 0.005; // Front face + offset
    const totalRunLengthM = config.run.length / 1000;
    const benchtopLeftX = -totalRunLengthM / 2;
    const benchtopRightX = totalRunLengthM / 2;
    
    // Create benchtop total length dimension
    this.cabinetBuilder.createDimensionLine(
      new Vector3(benchtopLeftX, benchtopTopY + 0.08, benchtopFrontZ),
      new Vector3(benchtopRightX, benchtopTopY + 0.08, benchtopFrontZ),
      `${config.run.length}mm`,
      'horizontal',
      false
    );
  }

  setWallColor(color: string): void {
    if (!this.wallMaterial) return;
    
    const colorMap: Record<string, Color3> = {
      'white': new Color3(0.95, 0.95, 0.95),
      'cream': new Color3(0.98, 0.96, 0.90),
      'light_grey': new Color3(0.85, 0.85, 0.85),
      'beige': new Color3(0.92, 0.88, 0.80),
      'light_blue': new Color3(0.85, 0.90, 0.95),
    };
    
    this.wallMaterial.diffuseColor = colorMap[color] || colorMap['white'];
  }

  dispose() {
    this.cabinetMeshes.forEach(mesh => mesh.dispose());
    if (this.benchtopMesh) {
      this.benchtopMesh.dispose();
    }
    if (this.wallMesh) {
      this.wallMesh.dispose();
    }
    if (this.wallMaterial) {
      this.wallMaterial.dispose();
    }
    this.cabinetBuilder.dispose();
    this.scene.dispose();
    this.engine.dispose();
  }
}
