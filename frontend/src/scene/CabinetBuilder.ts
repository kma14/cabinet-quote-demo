import { Mesh, StandardMaterial, Scene, Vector3, Color3, MeshBuilder, DynamicTexture, LinesMesh } from '@babylonjs/core';

export class CabinetBuilder {
  private scene: Scene;
  private cabinetMaterial: StandardMaterial;
  private benchtopMaterial: StandardMaterial;
  private handleMaterial: StandardMaterial;
  private handleMeshes: Mesh[] = [];
  private dimensionLabels: (Mesh | LinesMesh)[] = [];

  constructor(scene: Scene) {
    this.scene = scene;
    
    // Create simple materials
    this.cabinetMaterial = new StandardMaterial('cabinetMaterial', scene);
    this.cabinetMaterial.diffuseColor = new Color3(0.95, 0.95, 0.95); // Default white
    
    this.benchtopMaterial = new StandardMaterial('benchtopMaterial', scene);
    this.benchtopMaterial.diffuseColor = new Color3(0.7, 0.6, 0.5); // Default laminate color
    
    // Handle material (metallic/chrome look)
    this.handleMaterial = new StandardMaterial('handleMaterial', scene);
    this.handleMaterial.diffuseColor = new Color3(0.7, 0.7, 0.75);
    this.handleMaterial.specularColor = new Color3(0.8, 0.8, 0.8);
    this.handleMaterial.metallic = 0.8;
  }

  setFinishColor(color: string) {
    // Map finish names to colors (simple mapping)
    const colorMap: Record<string, Color3> = {
      'white_matte': new Color3(0.95, 0.95, 0.95),
      'grey_matte': new Color3(0.6, 0.6, 0.6),
      'oak': new Color3(0.8, 0.7, 0.5),
      'walnut': new Color3(0.4, 0.3, 0.2),
    };
    
    this.cabinetMaterial.diffuseColor = colorMap[color] || colorMap['white_matte'];
  }

  setBenchtopColor(color: string) {
    const colorMap: Record<string, Color3> = {
      'laminate': new Color3(0.7, 0.6, 0.5),
      'stone': new Color3(0.9, 0.9, 0.85),
      'timber': new Color3(0.6, 0.5, 0.4),
    };
    
    this.benchtopMaterial.diffuseColor = colorMap[color] || colorMap['laminate'];
  }

  /**
   * Creates a cabinet box mesh.
   * 
   * @param width - Cabinet width in millimeters (from KitchenConfig)
   * @param depth - Cabinet depth in millimeters (standard 600mm)
   * @param height - Cabinet height in millimeters (standard 900mm)
   * @param position - 3D position in meters (Babylon.js uses meters)
   * @returns The created mesh
   */
  createCabinet(width: number, depth: number, height: number, position: Vector3, handleType: string = 'none'): Mesh {
    // Create simple box for cabinet using MeshBuilder (more reliable)
    // Babylon.js uses meters, so convert mm to meters by dividing by 1000
    const widthM = width / 1000;
    const depthM = depth / 1000;
    const heightM = height / 1000;
    
    const cabinet = MeshBuilder.CreateBox(`cabinet_${position.x}`, {
      width: widthM,
      depth: depthM,
      height: heightM,
    }, this.scene);
    
    cabinet.position = position;
    
    // Use the shared material (it's already set with the correct finish color)
    cabinet.material = this.cabinetMaterial;
    
    // Add dimension label
    this.createDimensionLabel(width, height, position, widthM, heightM);
    
    // Add handle if specified
    if (handleType !== 'none') {
      this.createHandle(handleType, widthM, heightM, position, width);
    }
    
    return cabinet;
  }

  private createDimensionLabel(width: number, height: number, position: Vector3, widthM: number, heightM: number): void {
    // Create dimension lines and labels showing width and height
    // Position lines in front of cabinet (slightly forward from front face)
    const cabinetFrontZ = position.z + 0.3; // Front face of cabinet
    const dimLineZ = cabinetFrontZ + 0.005; // 5mm in front for visibility
    const cabinetTopY = position.y + heightM / 2;
    const cabinetBottomY = position.y - heightM / 2;
    const cabinetLeftX = position.x - widthM / 2;
    const cabinetRightX = position.x + widthM / 2;
    
    // Create width dimension (horizontal line at top)
    this.createDimensionLine(
      new Vector3(cabinetLeftX, cabinetTopY + 0.05, dimLineZ),
      new Vector3(cabinetRightX, cabinetTopY + 0.05, dimLineZ),
      `${width}mm`,
      'horizontal',
      false
    );
    
    // Create height dimension (vertical line on right side)
    // Extension lines should point right (toward the cabinet)
    const heightDimX = cabinetRightX + 0.05; // Position on right side
    this.createDimensionLine(
      new Vector3(heightDimX, cabinetBottomY, dimLineZ),
      new Vector3(heightDimX, cabinetTopY, dimLineZ),
      `${height}mm`,
      'vertical',
      true // isRightSide = true - extension lines point right
    );
  }

  // Make createDimensionLine accessible for benchtop dimensions
  createDimensionLine(start: Vector3, end: Vector3, labelText: string, orientation: 'horizontal' | 'vertical', isRightSide: boolean = false): void {
    // Create extension lines (short lines at start and end)
    const extLineLength = 0.02; // 20mm extension lines
    
    let labelPlane: Mesh;
    
    if (orientation === 'horizontal') {
      // Horizontal dimension: extension lines go down to cabinet top
      const leftExt = MeshBuilder.CreateLines(`extLeft_${start.x}`, {
        points: [
          new Vector3(start.x, start.y, start.z),
          new Vector3(start.x, start.y - extLineLength, start.z)
        ]
      }, this.scene);
      leftExt.color = new Color3(0, 0, 0); // Black color
      
      const rightExt = MeshBuilder.CreateLines(`extRight_${end.x}`, {
        points: [
          new Vector3(end.x, end.y, end.z),
          new Vector3(end.x, end.y - extLineLength, end.z)
        ]
      }, this.scene);
      rightExt.color = new Color3(0, 0, 0); // Black color
      
      // Dimension line (main horizontal line)
      const dimLine = MeshBuilder.CreateLines(`dimLine_${start.x}`, {
        points: [start, end]
      }, this.scene);
      dimLine.color = new Color3(0, 0, 0); // Black color
      
      // Text label at center - larger size for readability, no truncation
      labelPlane = MeshBuilder.CreatePlane(`label_${start.x}`, {
        width: 0.3,
        height: 0.08, // Taller to prevent truncation
      }, this.scene);
      labelPlane.position = new Vector3(
        (start.x + end.x) / 2,
        start.y - 0.01,
        start.z + 0.002 // Slightly forward to be visible
      );
      // Fix text reversal by flipping plane 180 degrees
      labelPlane.rotation.y = Math.PI;
      
      this.dimensionLabels.push(leftExt, rightExt, dimLine, labelPlane);
    } else {
      // Vertical dimension: extension lines direction depends on side
      // If right side, extension lines go right; if left side, they go left
      const extDirection = isRightSide ? extLineLength : -extLineLength;
      
      const bottomExt = MeshBuilder.CreateLines(`extBottom_${start.y}`, {
        points: [
          new Vector3(start.x, start.y, start.z),
          new Vector3(start.x + extDirection, start.y, start.z)
        ]
      }, this.scene);
      bottomExt.color = new Color3(0, 0, 0); // Black color
      
      const topExt = MeshBuilder.CreateLines(`extTop_${end.y}`, {
        points: [
          new Vector3(end.x, end.y, end.z),
          new Vector3(end.x + extDirection, end.y, end.z)
        ]
      }, this.scene);
      topExt.color = new Color3(0, 0, 0); // Black color
      
      // Dimension line (main vertical line)
      const dimLine = MeshBuilder.CreateLines(`dimLine_${start.y}`, {
        points: [start, end]
      }, this.scene);
      dimLine.color = new Color3(0, 0, 0); // Black color
      
      // Text label at center, rotated - larger size for readability, no truncation
      labelPlane = MeshBuilder.CreatePlane(`label_${start.y}`, {
        width: 0.3,
        height: 0.08, // Taller to prevent truncation
      }, this.scene);
      // Position label on the correct side based on isRightSide
      const labelX = isRightSide ? start.x + 0.01 : start.x - 0.01;
      labelPlane.position = new Vector3(
        labelX,
        (start.y + end.y) / 2,
        start.z + 0.002 // Slightly forward to be visible
      );
      labelPlane.rotation.z = Math.PI / 2; // Rotate 90 degrees for vertical text
      // Fix text reversal by flipping plane 180 degrees
      labelPlane.rotation.y = Math.PI;
      
      this.dimensionLabels.push(bottomExt, topExt, dimLine, labelPlane);
    }
    
    // Parse label text to separate number and unit
    const match = labelText.match(/^(\d+)(mm)$/);
    let numberText = labelText;
    let unitText = '';
    
    if (match) {
      numberText = match[1]; // Just the number
      unitText = match[2]; // "mm"
    }
    
    // Create text texture with white text on transparent background
    // Larger texture to prevent truncation
    const texture = new DynamicTexture(`dimTex_${start.x}_${start.y}`, { width: 512, height: 256 }, this.scene, false);
    const ctx = texture.getContext();
    
    // IMPORTANT: Clear to fully transparent - no black background
    // Use fillRect with transparent color to ensure alpha channel is set
    ctx.fillStyle = 'rgba(0, 0, 0, 0)'; // Fully transparent
    ctx.fillRect(0, 0, 512, 256);
    
    // Draw number in large font
    ctx.fillStyle = 'white';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)'; // Subtle outline for visibility
    ctx.lineWidth = 2;
    ctx.font = 'bold 72px Arial'; // Large number
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Draw number with outline
    ctx.strokeText(numberText, 256, 100);
    ctx.fillText(numberText, 256, 100);
    
    // Draw "mm" in smaller font below the number
    if (unitText) {
      ctx.font = 'bold 32px Arial'; // Smaller unit
      ctx.strokeText(unitText, 256, 180);
      ctx.fillText(unitText, 256, 180);
    }
    
    texture.update();
    
    const labelMaterial = new StandardMaterial(`labelMat_${start.x}`, this.scene);
    labelMaterial.diffuseTexture = texture;
    labelMaterial.emissiveTexture = texture; // Use emissive for bright white
    labelMaterial.emissiveColor = new Color3(1, 1, 1); // Bright white
    labelMaterial.disableLighting = true; // Always visible, no lighting effects
    labelMaterial.backFaceCulling = false; // Visible from both sides
    labelMaterial.useAlphaFromDiffuseTexture = true; // Enable transparency from texture
    labelMaterial.diffuseColor = new Color3(1, 1, 1); // White base
    labelMaterial.alpha = 1.0; // Fully opaque text
    // Ensure transparency - make material transparent where texture is transparent
    labelMaterial.opacityTexture = texture; // Use same texture for opacity
    
    labelPlane.material = labelMaterial;
  }

  private createHandle(handleType: string, cabinetWidth: number, cabinetHeight: number, cabinetPosition: Vector3, cabinetWidthMm: number): void {
    // Realistic handle positioning:
    // - Height: 400mm from bottom (standard)
    // - Horizontal: 100-150mm from right edge (typical for base cabinets)
    // - Depth: Slightly protruding from door (2-3mm)
    
    const handleHeightFromBottom = 0.4; // 400mm from bottom (standard)
    const cabinetBottomY = cabinetPosition.y - cabinetHeight / 2;
    const handleY = cabinetBottomY + handleHeightFromBottom;
    
    // Cabinet front face: cabinet center Z is at cabinetPosition.z, depth is 0.6m
    // So front face is at: cabinetPosition.z + 0.3 (half depth forward)
    const cabinetFrontZ = cabinetPosition.z + 0.3;
    const handleProtrusion = 0.003; // 3mm protrusion from door
    const handleZ = cabinetFrontZ + handleProtrusion;
    
    // Realistic horizontal positioning: 120mm from right edge
    // Cabinet left edge: cabinetPosition.x - cabinetWidth/2
    // Cabinet right edge: cabinetPosition.x + cabinetWidth/2
    // Handle position: right edge - 0.12m (120mm from right)
    const handleOffsetFromRight = 0.12; // 120mm from right edge
    const cabinetRightEdge = cabinetPosition.x + cabinetWidth / 2;
    const handleX = cabinetRightEdge - handleOffsetFromRight;
    
    let handle: Mesh;
    
    switch (handleType) {
      case 'bar':
        // Horizontal bar handle - typically 200-300mm long, positioned on right side
        // For wider cabinets, can be longer or centered
        const barLength = cabinetWidthMm > 800 ? 0.25 : 0.2; // 200-250mm depending on width
        handle = MeshBuilder.CreateCylinder(`handle_bar_${cabinetPosition.x}`, {
          height: barLength,
          diameter: 0.015, // 15mm diameter
        }, this.scene);
        handle.rotation.z = Math.PI / 2; // Rotate to horizontal (along X axis)
        // Position bar handle: center point is at handleX, extends leftward
        handle.position = new Vector3(
          handleX, // Center of bar at handle position (120mm from right)
          handleY,
          handleZ
        );
        break;
        
      case 'knob':
        // Round knob handle - single point, 120mm from right edge
        handle = MeshBuilder.CreateSphere(`handle_knob_${cabinetPosition.x}`, {
          diameter: 0.04, // 40mm knob
        }, this.scene);
        handle.position = new Vector3(
          handleX,
          handleY,
          handleZ
        );
        break;
        
      case 'cup':
        // Cup handle (curved pull) - typically 80-100mm tall
        handle = MeshBuilder.CreateCylinder(`handle_cup_${cabinetPosition.x}`, {
          height: 0.08, // 80mm tall
          diameter: 0.03, // 30mm wide
        }, this.scene);
        handle.rotation.x = Math.PI / 6; // Slight forward angle for cup shape
        handle.position = new Vector3(
          handleX,
          handleY,
          handleZ
        );
        break;
        
      case 'pull':
        // Vertical pull handle - typically 120-160mm tall, centered vertically
        // Positioned on right side but vertically centered
        const pullHeight = 0.14; // 140mm tall
        const pullY = cabinetBottomY + cabinetHeight / 2; // Center of cabinet height
        handle = MeshBuilder.CreateCylinder(`handle_pull_${cabinetPosition.x}`, {
          height: pullHeight,
          diameter: 0.02, // 20mm diameter
        }, this.scene);
        handle.position = new Vector3(
          handleX,
          pullY,
          handleZ
        );
        break;
        
      default:
        return; // No handle
    }
    
    handle.material = this.handleMaterial;
    this.handleMeshes.push(handle);
  }

  clearHandles(): void {
    this.handleMeshes.forEach(mesh => mesh.dispose());
    this.handleMeshes = [];
  }

  clearDimensionLabels(): void {
    this.dimensionLabels.forEach(item => {
      if (item) {
        item.dispose();
      }
    });
    this.dimensionLabels = [];
  }

  createBenchtop(length: number, depth: number, position: Vector3): Mesh {
    const benchtopThickness = 0.04; // 40mm
    const cabinetHeight = 0.9; // 900mm
    
    const benchtop = MeshBuilder.CreateBox(`benchtop_${position.x}`, {
      width: length / 1000,
      depth: depth / 1000,
      height: benchtopThickness,
    }, this.scene);
    
    // Position benchtop on top of cabinets
    // Cabinet top is at cabinetHeight (0.9m), benchtop center is at cabinetHeight + half thickness
    benchtop.position = new Vector3(
      position.x,                                    // X: centered on run
      cabinetHeight + benchtopThickness / 2,        // Y: on top of cabinets (0.92m)
      position.z                                     // Z: same as cabinets
    );
    benchtop.material = this.benchtopMaterial;
    
    return benchtop;
  }

  dispose() {
    this.clearHandles();
    this.clearDimensionLabels();
    this.cabinetMaterial.dispose();
    this.benchtopMaterial.dispose();
    this.handleMaterial.dispose();
  }
}
