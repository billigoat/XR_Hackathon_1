/**
 * Specs Inc. 2026
 * UIKitImageColorCycler – Cycles an Image tint when a Spectacles UIKit button fires onTriggerUp.
 *
 * Connections:
 * - Assign a UIKit BaseButton (e.g. RectangleButton, RoundButton) and the Image whose tint should change.
 * - Fill “Tint Colors” with one or more RGBA colors; each press advances to the next entry (wraps).
 */
import NativeLogger from "SpectaclesInteractionKit.lspkg/Utils/NativeLogger"
import {BaseButton} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/BaseButton"

@component
export class UIKitImageColorCycler extends BaseScriptComponent {
  @ui.label(
    '<span style="color: #60A5FA;">UIKitImageColorCycler – cycle Image tint via UIKit button</span><br/><span style="color: #94A3B8; font-size: 11px;">Assign a UIKit button and an Image; set Tint Colors (array). Button must call <code>initialize()</code> on start (this script does it if needed).</span>'
  )
  @ui.separator

  @ui.label('<span style="color: #60A5FA;">References</span>')
  @ui.group_start("References")
  @input
  @hint("UIKit button (RectangleButton, RoundButton, etc.) that receives pinch / trigger input")
  uiButton!: BaseButton

  @input
  @hint("Image component whose tint (mainPass.baseColor) will change")
  targetImage!: Image
  @ui.group_end

  @ui.separator
  @ui.label('<span style="color: #60A5FA;">Colors</span>')
  @ui.group_start("Colors")
  @input
  @hint("RGBA colors to cycle through on each button release (onTriggerUp)")
  tintColors: vec4[] = []

  @input
  @hint("If true, apply tintColors[0] when the Lens starts")
  applyInitialTintOnStart: boolean = true
  @ui.group_end

  @ui.separator
  @ui.label('<span style="color: #60A5FA;">Logging</span>')
  @input
  @hint("Enable general logging")
  enableLogging: boolean = false

  @input
  @hint("Enable lifecycle event logging")
  enableLoggingLifecycle: boolean = false

  private readonly logger = new NativeLogger("UIKitImageColorCycler")
  /** Index of the color that will be applied on the next button release. */
  private nextTintIndex: number = 0

  onAwake(): void {
    if (this.enableLoggingLifecycle) {
      this.logger.d("LIFECYCLE: onAwake()")
    }
    this.createEvent("OnStartEvent").bind(() => this.onStart())
  }

  private onStart(): void {
    if (this.enableLoggingLifecycle) {
      this.logger.d("LIFECYCLE: onStart()")
    }

    if (!this.uiButton) {
      this.logger.e("uiButton is not assigned in the Inspector.")
      return
    }
    if (!this.targetImage) {
      this.logger.e("targetImage is not assigned in the Inspector.")
      return
    }
    if (!this.tintColors || this.tintColors.length === 0) {
      this.logger.e("tintColors is empty. Add at least one color in the Inspector.")
      return
    }

    this.uiButton.initialize()
    this.uiButton.onTriggerUp.add(() => this.onTriggerUp())

    if (this.applyInitialTintOnStart) {
      const c = this.tintColors[0]
      this.targetImage.mainPass.baseColor = c
      this.nextTintIndex = this.tintColors.length > 1 ? 1 % this.tintColors.length : 0
    }
  }

  private onTriggerUp(): void {
    if (this.tintColors.length === 0) {
      return
    }
    const c = this.tintColors[this.nextTintIndex]
    this.targetImage.mainPass.baseColor = c
    this.nextTintIndex = (this.nextTintIndex + 1) % this.tintColors.length
    if (this.enableLogging) {
      this.logger.d(`Applied tint slot (next starts at ${this.nextTintIndex})`)
    }
  }
}
