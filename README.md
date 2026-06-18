# ⚡ EV Used-Market Battery Diagnostic Platform

A luxury-minimalist web application designed to evaluate the true State of Health (SOH) of electric two-wheelers using an interactive, non-invasive 5 km real-world test ride ritual.

This project completely abstracts away complex chemical and electrical engineering parameters, allowing everyday vehicle buyers to diagnose battery health using basic dashboard metrics.

---

## 🎨 Visual Identity & Aesthetic

The user interface transitions away from generic, bright cyberpunk gaming themes into a refined luxury-automotive aesthetic utilizing a premium minimalist palette:
* **Deep Contrast Spaces:** Black (`#000500`) blended with Dark Coffee (`#362417`).
* **Accent & Typography:** Elegant Almond Cream (`#F1DABF`) and Taupe (`#92817A`).
* **Luxury Diagnostics:** Rather than harsh, oversaturated notifications, the app implements soft, muted tonal markers (Sage Green, Ochre Gold, Terracotta Red) to deliver clear visual validation through an animated SVG vector progress ring.

---

## 🛠️ Software Architecture & Logic

The system eliminates reliance on expensive OBD-II hardware scanners by translating physical degradation indicators into a dual-metric calculation model:

### 1. Capacity SOH Estimation
Calculates an efficiency score by matching the actual energy depleted over the test route against the preset manufacturer baseline ($D_{\text{nominal}}$):
$$\text{Expected Drop \%} = \frac{\text{Distance Driven}}{\text{Nominal Range Per 1\% Battery}}$$

$$\text{Capacity SOH} = \left( \frac{\text{Expected Drop \%}}{\text{Actual Drop \%}} \right) \times 100$$

### 2. Linear Range Accuracy Index
Evaluates real-world performance relative to software predictions. If an EV claims to drop 10 km of estimated range while traveling an actual distance of 5 km, its tracking accuracy is severely compromised.

### 3. The Structural Penalty Safety Vault (Bug Fix)
Vehicle OEMs frequently update dashboard estimation profiles (the "Guess-o-Meter") via Over-The-Air (OTA) updates, which can mask true cell degradation during short drives. 

To solve this, the script introduces a dynamic threshold tripwire:
```javascript
if (rLost > (dActual * 2)) {
    // High degradation penalty triggered: Range masking anomaly detected
    calculatedSoh = (capacitySoh * 0.40) + (rangeSoh * 0.60);
} else {
    // Balanced nominal performance profile
    calculatedSoh = (capacitySoh * 0.70) + (rangeSoh * 0.30);
}
