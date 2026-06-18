document.addEventListener('DOMContentLoaded', () => {
    // Model Specifications Presets Database
    const modelPresets = {
        'bajaj-chetak-premium': { name: 'Bajaj Chetak Premium', motor: '4.2 kW', battery: '3.2 kWh', nominalRangePerPct: 1.15 },
        'ola-s1-pro': { name: 'Ola S1 Pro', motor: '4 kW', battery: '4.0 kWh', nominalRangePerPct: 1.35 },
        'tvs-iqube': { name: 'TVS iQube S', motor: '4.4 kW', battery: '3.04 kWh', nominalRangePerPct: 1.00 },
        'ather-450x': { name: 'Ather 450X', motor: '6.4 kW', battery: '3.7 / 2.9 kWh', nominalRangePerPct: 1.10 },
        'generic-low': { name: 'Budget Commuter', motor: '2.5 kW', battery: '2.0 kWh', nominalRangePerPct: 0.75 }
    };

    // DOM Element Mappings
    const elModel = document.getElementById('scooter-model');
    const elDistance = document.getElementById('distance-driven');
    const elPctDropped = document.getElementById('pct-dropped');
    const elRangeLost = document.getElementById('range-lost');

    const outSoh = document.getElementById('soh-display');
    const outAnalysis = document.getElementById('analysis-text');
    const outMotor = document.getElementById('spec-motor');
    const outBattery = document.getElementById('spec-battery');
    const elCircle = document.getElementById('gauge-progress');

    // Circular Gauge Metric Calculation Constraint
    const circumference = 2 * Math.PI * 70; // r = 70

    function executeBatteryAnalysis() {
        const selectedPreset = modelPresets[elModel.value];
        const dActual = parseFloat(elDistance.value) || 0;
        const pDropped = parseFloat(elPctDropped.value) || 0;
        const rLost = parseFloat(elRangeLost.value) || 0;

        // Display Hardware Profiles
        outMotor.textContent = selectedPreset.motor;
        outBattery.textContent = selectedPreset.battery;

        if (dActual <= 0 || pDropped <= 0 || rLost <= 0) {
            outSoh.textContent = "--%";
            outAnalysis.textContent = "Please enter valid test ride data numbers to initialize.";
            elCircle.style.strokeDashoffset = circumference;
            elCircle.style.stroke = "rgba(146, 129, 122, 0.1)";
            outSoh.style.color = "var(--text-primary)";
            return;
        }

        // 1. Calculate Capacity SOH Based on Efficiency Deficit
        const expectedPercentageDrop = dActual / selectedPreset.nominalRangePerPct;
        let capacitySoh = (expectedPercentageDrop / pDropped) * 100;
        if (capacitySoh > 100) capacitySoh = 100;

        // 2. Calculate Linear Range Accuracy Index
        const rangeAccuracyRatio = dActual / rLost;
        let rangeSoh = rangeAccuracyRatio * 100;
        if (rangeSoh > 100) rangeSoh = 100;

        // 3. Combined Analytics with a Safety Vault (Fixes masking bug)
        let calculatedSoh;
        if (rLost > (dActual * 2)) {
            // Drop Penalty applied if range lost is over double actual distance
            calculatedSoh = (capacitySoh * 0.40) + (rangeSoh * 0.60);
        } else {
            // Balanced configuration matrix
            calculatedSoh = (capacitySoh * 0.70) + (rangeSoh * 0.30);
        }
        
        // Strict operational caps
        if (calculatedSoh > 100) calculatedSoh = 100;
        if (calculatedSoh < 10) calculatedSoh = 10;

        const roundedSoh = Math.round(calculatedSoh);

        // Animate the SVG circular path ring dynamically
        outSoh.textContent = roundedSoh + "%";
        const offset = circumference - (roundedSoh / 100) * circumference;
        elCircle.style.strokeDashoffset = offset;

        // Render Dynamic Luxury Status Colors matching style.css perfectly
        if (roundedSoh >= 88) {
            elCircle.style.stroke = "var(--status-excellent)";
            outSoh.style.color = "var(--status-excellent)";
        } else if (roundedSoh >= 75) {
            elCircle.style.stroke = "var(--status-wear)";
            outSoh.style.color = "var(--status-wear)";
        } else {
            elCircle.style.stroke = "var(--status-warning)";
            outSoh.style.color = "var(--status-warning)";
        }

        // Output Status Verdicts
        let verdict = "";
        if (roundedSoh >= 88) {
            verdict = `The battery is in Excellent condition. It handles discharge efficiently. It lost ${rLost} km of estimated range to cover ${dActual} km of real road, which matches solid factory cell balancing. Safe buy!`;
        } else if (roundedSoh >= 75) {
            verdict = `The battery shows Moderate Wear. The drop rate is acceptable, but the dashboard range indicator drops faster (${rLost} km lost over a true ${dActual} km ride) than normal. Price negotiation is recommended.`;
        } else {
            verdict = `⚠️ Warning: Significant Degradation Detected. The battery percentage dropped by ${pDropped}% inside a short ${dActual} km window, and the screen lost a massive ${rLost} km of estimated range. The chemical capacity is highly compromised. Avoid or demand an official battery replacement.`;
        }

        outAnalysis.textContent = verdict;
    }

    // Attach Active Input Listeners across components
    [elModel, elDistance, elPctDropped, elRangeLost].forEach(element => {
        element.addEventListener('input', executeBatteryAnalysis);
    });

    // Run Initial State Evaluation on bootup
    executeBatteryAnalysis();
});