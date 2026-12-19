export const RESOURCE_REVIEWED_DATE = "2026-08-27";
export const RESOURCE_REVIEWED_DATE_LABEL = "August 27, 2026";

export type ResourceSource = {
  label: string;
  url: string;
};

export type DiagnosticStep = {
  id?: string;
  title: string;
  detail: string;
  affiliateRecommendation?: AffiliateRecommendation;
};

export type AffiliateRecommendation = {
  guide?: import("./guide-products").Guide;
  beforeLink: string;
  label: string;
  href: string;
  afterLink: string;
  productName?: string;
  amazonAsin?: string;
  affiliateTag?: string;
  linkId?: string;
  placementId?: string;
};

export type ResourceSection = {
  kicker: string;
  title: string;
  paragraphs: string[];
  affiliateRecommendation?: AffiliateRecommendation;
};

export type TroubleshootingResource = {
  slug: string;
  reviewedDate?: string;
  reviewedDateLabel?: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  dek: string;
  quickAnswer: string;
  quickGuide?: {
    title: string;
    items: Array<{ label: string; detail: string; href?: string }>;
    next?: { label: string; href: string };
  };
  principle: string;
  accent: "coral" | "cobalt" | "sage" | "aqua" | "lime";
  steps: DiagnosticStep[];
  sections: ResourceSection[];
  faq: Array<{ question: string; answer: string }>;
  sources: ResourceSource[];
  relatedSlugs: string[];
};

export const resources: TroubleshootingResource[] = [
  {
    slug: "stop-drafts-from-windows-without-replacement",
    reviewedDate: "2026-12-15",
    reviewedDateLabel: "December 15, 2026",
    title: "How to fix drafty windows without replacing them",
    metaTitle: "How to Fix Drafty Windows Without Replacing Them",
    metaDescription:
      "Find the leak with a tissue. Compare a window draft stopper, an insulation kit and a seal repair, then calculate how much weatherstripping you need.",
    eyebrow: "Window air leak troubleshooting",
    dek: "A cold spot beside the glass can feel just like air coming through a gap. One strip of tissue can help you tell them apart.",
    quickAnswer:
      "Close and latch the window. On a windy day, hold a strip of tissue beside each seam. If it moves repeatedly at one edge, check the seal there. Try the same spot again after the repair.",
    principle:
      "The glass can feel cold even when every seam is tight.",
    accent: "cobalt",
    quickGuide: {
      title: "Do I need a window draft stopper, an insulation kit or a repair?",
      items: [
        { label: "Air along the bottom", detail: "A removable draft stopper on the sill can help for tonight. If the draft disappears when you latch the window, skip the purchase." },
        { label: "Air at a moving edge", detail: "Check that the sash closes squarely. If the seal is worn, match the weatherstripping. A stopper on the sill leaves a side leak untouched." },
        { label: "Air around fixed trim", detail: "Check for a small, dry gap where the trim meets the wall. Use compatible caulk there. Keep moving tracks and drainage slots clear." },
        { label: "Cold glass with still tissue at the seams", detail: "An indoor window insulation kit can trap a layer of air over the glass. Skip film on windows you need to open for ventilation or escape." },
      ],
      next: { label: "Find the right seal and estimate the length ↓", href: "#draft-selector" },
    },
    steps: [
      {
        title: "Try a paper test at a closing edge",
        detail:
          "Close the sash gently on a narrow strip of paper where it presses against the sill. Compare the grip at the left, middle and right. If the paper slides out easily at one end, look for a folded seal or an uneven latch. Never force the lock.",
      },
      {
        title: "Separate moving joints from fixed joints",
        detail:
          "If the leak follows the operable sash, inspect the existing weatherstripping for compression loss, tears, gaps, or misalignment. If the leak comes from a fixed trim or frame joint, inspect the caulk line instead.",
      },
      {
        title: "Check behind the interior trim when the edge still leaks",
        detail:
          "Air behind intact trim may come through a wider gap between the frame and the wall. A window professional can check whether closed-cell backer rod with sealant or low-expansion window and door foam fits that gap. Stop if you see water staining or rot. In pre-1978 homes, check EPA lead-safe guidance before disturbing painted trim.",
      },
      {
        title: "Retest before adding another layer",
        detail:
          "After each repair, repeat the same airflow check. If the original leak disappears, stop. Layering several products over an unidentified problem can hide water damage or make future service harder.",
      },
    ],
    sections: [
      {
        kicker: "Choose the material by the joint",
        title: "Weatherstripping and caulk solve different problems",
        paragraphs: [
          "The U.S. Department of Energy distinguishes between weatherstripping for components that move and caulk for cracks and openings between stationary components. That distinction is useful because a seal that must flex every time a sash moves needs different properties from a fixed perimeter joint.",
          "For an operable window that leaks only when closed, check whether the sash is fully latching and pulling evenly into the seal before replacing the weatherstripping. A latch or alignment problem can mimic a failed seal.",
        ],
      },
      {
        kicker: "Seasonal insulation",
        title: "How to insulate drafty windows when the seams are tight",
        paragraphs: [
          "Air can cool against the glass and sink toward the sill. If the tissue stays still at the edges but you feel cold air falling in front of the pane, try an insulating shade you already own first.",
          "An indoor shrink film kit stretches across the frame. Measure the full area between the tape lines, including the trim you plan to cover. Check the tape instructions against your finish before buying. A five-window label assumes standard sizes.",
          "Use film only where the window can stay closed for the season. If the sash will not latch, the wood is soft or water keeps getting in, have the window inspected before covering it.",
        ],
        affiliateRecommendation: {
          guide: "windows",
          productName: "3M Indoor Window Insulator Kit, five-window pack",
          amazonAsin: "B00002NCJI",
          affiliateTag: "thewindowdraft-20",
          href: "https://www.amazon.com/dp/B00002NCJI/ref=nosim?tag=thewindowdraft-20",
          beforeLink: "One option is the",
          afterLink: "(film and mounting tape).",
          label: "Check it out on Amazon",
          linkId: "windows-3m-film",
          placementId: "windows-seasonal-insulation",
        },
      },
      {
        kicker: "Know when the project is bigger",
        title: "Local sealing is not the same as whole house air sealing",
        paragraphs: [
          "Sealing an obvious window gap is a targeted repair. A major whole house air sealing project can change how the building exchanges air and how fuel burning equipment receives combustion air. If you are tightening an older home extensively, especially one with atmospherically vented combustion appliances, include ventilation and combustion safety in the plan.",
        ],
      },
    ],
    faq: [
      {
        question: "Should I caulk every edge of an operable window?",
        answer:
          "No. Do not caulk a joint that must move for the window to operate or drain. Use weatherstripping on the intended moving seal and caulk only appropriate stationary gaps.",
      },
      {
        question: "Can plastic window film stop a draft?",
        answer:
          "Seasonal interior film can reduce air movement and improve comfort, but it is better treated as a secondary measure. If a serviceable joint is leaking, repair the actual leak first.",
      },
      {
        question: "Can I use a window draft stopper instead of replacing the window?",
        answer:
          "A stopper can give temporary relief at the sill. A worn seal alone rarely calls for a whole new window. If the frame is rotten, the sash is badly warped or the window will not open and close safely, ask a window specialist whether it can be repaired.",
      },
    ],
    sources: [
      { label: "3M indoor window film kit specifications", url: "https://www.3m.com/3M/en_US/p/d/v000359932/" },
      { label: "ENERGY STAR window tests and film kits", url: "https://www.energystar.gov/saveathome/seal_insulate/plastic-over-windows" },
      { label: "Maryland Energy Administration guide to weatherstripping types", url: "https://energy.maryland.gov/residential/pages/technicalassistance/weatherstripping.aspx" },
      { label: "Pacific Northwest National Laboratory guide to sealing rough openings", url: "https://basc.pnnl.gov/diy-guides/air-seal-and-insulate-window-rough-openings" },
      { label: "EPA lead-safe renovation guidance", url: "https://www.epa.gov/lead/lead-safe-renovations-diyers" },
      { label: "U.S. Fire Administration home escape planning", url: "https://www.usfa.fema.gov/prevention/home-fires/prepare-for-fire/home-fire-escape-plans/" },
      {
        label: "U.S. Department of Energy: Insulation and air sealing essentials",
        url: "https://www.energy.gov/cmei/buildings/articles/energy-efficient-home-improvement-credit-insulation-and-air-sealing",
      },
      {
        label: "U.S. Department of Energy: Renters energy saving guidance",
        url: "https://www.energy.gov/save/renters",
      },
    ],
    relatedSlugs: [
      "air-purifier-cadr-room-size-guide",
      "prevent-bathroom-mold-growth-steps",
    ],
  },
  {
    slug: "fix-noisy-bathroom-exhaust-fan",
    reviewedDate: "2026-12-15",
    reviewedDateLabel: "December 15, 2026",
    title: "Why is my bathroom exhaust fan so loud?",
    metaTitle: "How to Fix a Noisy Bathroom Fan | Rattling or Squealing",
    metaDescription:
      "Match a rattle, squeal, hum or whistle to the likely cause. See when cleaning can help and when to check the motor, duct or damper before buying parts.",
    eyebrow: "Bathroom fan troubleshooting",
    dek: "A new rattle, a high squeal and a rush of air point to different parts. First, note whether the sound stops when you switch off the fan.",
    quickAnswer:
      "If the fan hums without turning, switch it off and leave it off for service. For a fan that runs but has become noisy, start with the sound below. Before cleaning, turn off power at the breaker and follow your model’s manual. If you can’t verify the power is off or reach the fan safely, call a professional.",
    principle:
      "If you still hear tapping after the blades stop, check the air path before pricing a motor.",
    accent: "sage",
    quickGuide: {
      title: "Find your bathroom fan noise",
      items: [
        { label: "Rattle or vibration", detail: "A loose grille, dust buildup, or an unbalanced blower wheel can make the fan rattle.", href: "#check-grille-and-blower" },
        { label: "Squeaky bathroom fan", detail: "A squeak that slows as the fan coasts to a stop suggests a moving part. Check for rubbing or debris before suspecting worn bearings.", href: "#match-the-sound" },
        { label: "Hum without spinning", detail: "Switch it off. A jammed blower or a failing motor may be preventing it from starting.", href: "#match-the-sound" },
        { label: "Roar or whistle", detail: "Check the damper and duct for restricted airflow.", href: "#inspect-the-air-path" },
      ],
      next: { label: "Still squealing after cleaning? Check motor fit before replacing the whole fan.", href: "/bathroom-exhaust-fan-repair-or-replace#fan-fit" },
    },
    steps: [
      {
        title: "Turn off power before opening the fan",
        detail:
          "Turn the fan circuit off at the breaker before removing the grille or touching the motor, blower wheel, wiring, or internal connectors. If you cannot verify the power is off, leave the cover in place and call a professional.",
      },
      {
        id: "check-grille-and-blower",
        title: "Start with the grille and blower wheel",
        detail:
          "Vacuum dust from the grille, housing, and blower wheel. Dust can restrict airflow and create imbalance. Spin the blower by hand with power off and look for rubbing, wobble, or debris.",
      },
      {
        id: "match-the-sound",
        title: "Match the sound to the likely system",
        detail:
          "Rattling and vibration suggest looseness or imbalance. Grinding or squealing suggest bearing or motor wear. Humming with little or no rotation suggests a stalled mechanical load or motor problem. Airflow roar or whistle points more toward restriction, duct shape, or a damper problem.",
      },
      {
        id: "inspect-the-air-path",
        title: "Inspect the air path",
        detail:
          "Check that the fan damper and exterior wall or roof cap open freely. Long duct runs, sharp turns, crushed flex duct, undersized duct, and blocked exterior caps can reduce airflow and increase noise.",
      },
      {
        title: "Check whether a replacement motor will fit",
        detail:
          "If the housing is solid, the duct is adequate, and a compatible replacement motor is available, motor replacement can be the least disruptive repair. If the fan is undersized, badly corroded, poorly ducted, or inherently loud, a complete replacement may solve more than one problem.",
      },
    ],
    sections: [
      {
        kicker: "Timing the noise",
        title: "Why does the bathroom fan rattle when it’s off?",
        paragraphs: [
          "If the tapping continues after the wheel stops and comes and goes with wind gusts, ask an installer to check the backdraft damper and the outside vent cap. Air moving through the duct can move the flap even with the fan off. Leave the flap free to move.",
          "If the rattle slows as the fan coasts to a stop, look for a loose grille, dirt on the wheel or a worn assembly. Persistent squealing or grinding after cleaning can mean worn motor bearings. Record the sound from the floor and note when it starts for the technician.",
        ],
      },
      {
        kicker: "Airflow still matters",
        title: "A quiet fan that does not exhaust outdoors is not fixed",
        paragraphs: [
          "The purpose of the fan is moisture removal. EPA guidance says bathroom exhaust should discharge outdoors rather than into an attic or another enclosed space. If the motor sounds better after service but steam still lingers, verify the duct, exterior termination, makeup air path, and actual airflow.",
        ],
      },
    ],
    faq: [
      {
        question: "Can dust really make a bathroom fan loud?",
        answer:
          "Yes. Dust can restrict airflow and create imbalance on the blower wheel. Cleaning is the lowest cost first check when the fan has gradually become louder.",
      },
      {
        question: "What does a squealing bathroom fan usually mean?",
        answer:
          "Persistent squealing or grinding often points toward motor bearing wear, although rubbing or debris should be ruled out first with the power off.",
      },
      {
        question: "Can I replace only the bathroom fan motor?",
        answer:
          "Sometimes. If the existing housing is sound and the manufacturer offers a compatible motor or upgrade assembly, replacing the internal assembly can avoid ceiling and duct modifications.",
      },
    ],
    sources: [
      { label: "Broan-NuTone on damper movement when the fan is off", url: "https://help.broan-nutone.com/en/bath-fans/Why-does-my-damper-stay-open-on-my-unit-4791" },
      {
        label: "Broan NuTone: Bathroom exhaust fan making noise",
        url: "https://broan-nutone.com/en-us/home/learn/my-bath-fan-sounds-like-a-lawnmower",
      },
      {
        label: "Home Ventilating Institute: Bathroom exhaust fans",
        url: "https://www.hvi.org/resources/publications/bathroom-exhaust-fans/",
      },
      {
        label: "U.S. EPA: Bathroom ventilation during remodeling",
        url: "https://www.epa.gov/indoor-air-quality-iaq/remodeling-your-home-and-indoor-air-quality",
      },
    ],
    relatedSlugs: [
      "bathroom-exhaust-fan-repair-or-replace",
      "bathroom-exhaust-fan-cfm-sizing",
      "prevent-bathroom-mold-growth-steps",
    ],
  },
  {
    slug: "prevent-bathroom-mold-growth-steps",
    reviewedDate: "2026-10-02",
    reviewedDateLabel: "October 2, 2026",
    title: "How to Prevent Bathroom Mold by Fixing the Moisture Problem",
    metaTitle: "Prevent Bathroom Mold: Control Moisture and Ventilation",
    metaDescription:
      "Reduce recurring bathroom mold by controlling humidity, exhausting shower moisture outdoors, checking fan airflow, and fixing leaks or condensation sources.",
    eyebrow: "Bathroom moisture control",
    dek: "Recurring mold is usually a moisture problem first. Cleaning matters, but the room must also dry reliably after showers.",
    quickAnswer:
      "If bathroom mold keeps returning, reduce the amount of time surfaces stay damp. Run a properly ducted exhaust fan during showers and continue ventilation afterward. EPA guidance generally favors indoor relative humidity around 30 to 50 percent when practical and below 60 percent. Fix plumbing or building leaks promptly. If steam and condensation remain long after a shower, inspect fan airflow, duct restrictions, exterior discharge, and makeup air instead of assuming the fan is effective just because it makes noise.",
    principle:
      "Mold cleanup treats the result. Moisture control addresses the condition that lets it return.",
    accent: "aqua",
    steps: [
      {
        title: "Confirm where the moisture is coming from",
        detail:
          "Separate shower humidity from plumbing leaks, roof or wall leaks, and condensation on cold surfaces. A fan cannot solve water entering through a failed pipe or building envelope.",
      },
      {
        title: "Exhaust bathroom air outdoors",
        detail:
          "Verify the fan duct terminates outdoors and that the exterior damper opens. Exhausting into an attic or enclosed cavity relocates the moisture instead of removing it from the building.",
      },
      {
        title: "Give the fan enough runtime",
        detail:
          "HVI recommends continuing bathroom ventilation for about 20 minutes after use. A timer or humidity sensing control can make this consistent.",
      },
      {
        title: "Watch the humidity trend, not one instant reading",
        detail:
          "A humidity meter can show whether the room spikes during a shower and then returns toward normal. If humidity stays elevated, investigate fan capacity, duct resistance, makeup air, and other moisture sources.",
        affiliateRecommendation: {
          beforeLink: "If you need a meter for these checks, the",
          label: "TempPro TP50 Classic hygrometer on Amazon",
          productName: "TempPro TP50 Classic hygrometer",
          guide: "bathroom",
          amazonAsin: "B01H1R0K68",
          affiliateTag: "thebathmold-20",
          placementId: "bathroom-humidity-meter",
          href: "https://www.amazon.com/dp/B01H1R0K68/ref=nosim?tag=thebathmold-20",
          afterLink:
            "is an option for comparing local humidity readings before and after a shower. Keep it away from splashes: it is not waterproof or a remote monitor. Measuring humidity does not cure mold or fix a leak; use the trend to decide which moisture or ventilation problem needs attention.",
        },
      },
    ],
    sections: [
      {
        kicker: "The fan must move air",
        title: "Noise from the grille does not prove adequate ventilation",
        paragraphs: [
          "EPA guidance specifically notes that a bathroom fan needs to exhaust enough air and discharge it outdoors. A running motor with a blocked cap, crushed duct, or poor makeup air path can still leave the room wet.",
          "If mirrors remain wet for a long time, paint stays damp, or condensation forms repeatedly on the ceiling and walls, treat that as evidence that the moisture removal process needs attention.",
        ],
      },
      {
        kicker: "Humidity is only part of the picture",
        title: "Leaks and cold surfaces can keep feeding the problem",
        paragraphs: [
          "EPA recommends fixing water problems promptly and drying damp materials. A bathroom with good ventilation can still develop mold if a supply line, tub surround, roof penetration, or exterior wall is leaking.",
          "Condensation can also form on cold surfaces. Insulation, air sealing, surface temperature, and ventilation can all affect whether water condenses even when there is no plumbing leak.",
        ],
      },
    ],
    faq: [
      {
        question: "What humidity should I aim for in a bathroom?",
        answer:
          "EPA guidance commonly recommends keeping indoor relative humidity around 30 to 50 percent when practical and below 60 percent. Short shower spikes are normal; the important question is whether the room dries back down.",
      },
      {
        question: "How long should a bathroom fan run after a shower?",
        answer:
          "HVI recommends about 20 minutes after bathroom use. A timer or humidity sensing control can make that easier to maintain.",
      },
      {
        question: "Will a stronger fan always fix mold?",
        answer:
          "No. The problem can also be a blocked or poorly routed duct, lack of makeup air, a plumbing leak, condensation, or a building envelope leak. Fan capacity is one part of the system.",
      },
    ],
    sources: [
      {
        label: "U.S. EPA: A brief guide to mold, moisture and your home",
        url: "https://www.epa.gov/mold/brief-guide-mold-moisture-and-your-home",
      },
      {
        label: "U.S. EPA: Main ways to control moisture in your home",
        url: "https://www.epa.gov/mold/what-are-main-ways-control-moisture-your-home",
      },
      {
        label: "Home Ventilating Institute: Bathroom ventilation",
        url: "https://www.hvi.org/resources/publications/bathroom-ventilation/",
      },
    ],
    relatedSlugs: [
      "fix-noisy-bathroom-exhaust-fan",
      "bathroom-exhaust-fan-cfm-sizing",
    ],
  },
  {
    slug: "bathroom-exhaust-fan-cfm-sizing",
    reviewedDate: "2026-09-14",
    reviewedDateLabel: "September 14, 2026",
    title: "Bathroom Exhaust Fan CFM Sizing Without Guesswork",
    metaTitle: "Bathroom Exhaust Fan CFM Sizing Guide",
    metaDescription:
      "Size a bathroom exhaust fan using HVI airflow guidance, room area, fixture count, duct resistance, makeup air, and noise considerations.",
    eyebrow: "Ventilation sizing",
    dek: "CFM is only useful when the installed fan can actually deliver it through the duct system.",
    quickAnswer:
      "HVI recommends at least 50 CFM for bathrooms 50 square feet and smaller. From 50 to 100 square feet, a common HVI guideline is about 1 CFM per square foot. For bathrooms over 100 square feet, HVI recommends sizing by fixtures: 50 CFM each for a toilet, shower, or standard bathtub, and 100 CFM for a jetted tub. The rated number is not the whole story because duct length, bends, diameter, exterior dampers, and makeup air affect installed airflow.",
    principle:
      "Size the air path, not just the fan box. A high CFM motor connected to a restrictive duct can still underperform.",
    accent: "coral",
    steps: [
      {
        title: "Measure the bathroom floor area",
        detail:
          "Multiply room length by width. For rooms up to 100 square feet, use the HVI guidance as the starting airflow target, with a 50 CFM minimum for smaller bathrooms.",
      },
      {
        title: "Use fixture based sizing for larger bathrooms",
        detail:
          "Above 100 square feet, HVI recommends adding 50 CFM for each toilet, shower, and standard tub, and 100 CFM for each jetted tub.",
      },
      {
        title: "Check duct diameter and route",
        detail:
          "Long runs, sharp elbows, crushed flex duct, and undersized duct increase static pressure. Choose a fan and duct arrangement that can deliver the required airflow under realistic resistance.",
      },
      {
        title: "Make sure replacement air can enter",
        detail:
          "Air cannot leave the bathroom efficiently if there is no path for air to enter. Door undercut and the relationship between the exhaust point and supply or transfer air affect performance.",
      },
      {
        title: "Compare sound after airflow is adequate",
        detail:
          "Sones describe perceived loudness. A quieter fan can still move adequate air, so do not assume louder means stronger.",
      },
    ],
    sections: [
      {
        kicker: "Example",
        title: "A 70 square foot bathroom starts around 70 CFM",
        paragraphs: [
          "Using the HVI 1 CFM per square foot guideline, a 7 by 10 foot bathroom starts at about 70 CFM. That is a target for delivered ventilation, not permission to ignore the duct. If the existing duct is undersized or badly routed, the installed airflow can be lower than the fan label suggests.",
        ],
      },
      {
        kicker: "Large bathroom example",
        title: "Fixture count can matter more than floor area",
        paragraphs: [
          "For a bathroom over 100 square feet with a shower, standard bathtub, and toilet, the HVI fixture method totals 150 CFM. An enclosed toilet room may need its own exhaust or operable window depending on the design and applicable requirements.",
        ],
      },
      {
        kicker: "Before you choose a model",
        title: "Compare certified airflow at realistic resistance",
        paragraphs: [
          "HVI-certified ratings give buyers a consistent third-party-tested starting point, but the fan still has to move air through the installed duct. When a manufacturer supplies a performance table, compare airflow at the duct size and static pressure that resemble the actual route rather than assuming the free-air or headline CFM will reach the room.",
          "A shorter, straighter, correctly sized duct usually preserves more of the rated airflow than a long route with tight elbows or crushed flex duct. If the existing route cannot be corrected, buying a larger box rating alone may add noise without delivering the intended ventilation.",
        ],
      },
    ],
    faq: [
      {
        question: "Is 50 CFM enough for a small bathroom?",
        answer:
          "HVI recommends 50 CFM as the minimum for bathrooms 50 square feet and smaller. Actual needs can be higher if the room has unusual ceiling height, duct resistance, or moisture load.",
      },
      {
        question: "Does a higher CFM fan always ventilate better?",
        answer:
          "Not automatically. The duct system and makeup air path must allow the fan to move the rated airflow. More motor capacity cannot fully compensate for a severely restricted air path.",
      },
      {
        question: "What is a sone?",
        answer:
          "A sone is a perceived loudness rating used for ventilation equipment. Lower sone ratings are quieter, but airflow and installation quality still need to be evaluated separately.",
      },
    ],
    sources: [
      {
        label: "Home Ventilating Institute: Bathroom exhaust fans",
        url: "https://www.hvi.org/resources/publications/bathroom-exhaust-fans/",
      },
      {
        label: "Home Ventilating Institute: Bathroom ventilation",
        url: "https://www.hvi.org/resources/publications/bathroom-ventilation/",
      },
      {
        label: "Broan NuTone: Exhaust fan buying guide",
        url: "https://broan-nutone.com/en-us/home/learn/exhaust-fan-buying-guide",
      },
    ],
    relatedSlugs: [
      "fix-noisy-bathroom-exhaust-fan",
      "bathroom-exhaust-fan-repair-or-replace",
      "prevent-bathroom-mold-growth-steps",
    ],
  },
  {
    slug: "bathroom-exhaust-fan-repair-or-replace",
    reviewedDate: "2026-12-15",
    reviewedDateLabel: "December 15, 2026",
    title: "Bathroom Exhaust Fan: Repair the Motor or Replace the Whole Fan?",
    metaTitle: "Replace the Bathroom Fan Motor or the Whole Fan?",
    metaDescription:
      "Check your fan model, housing size, duct and noise rating before buying a motor kit. See a Broan-NuTone example and when to replace the entire fan.",
    eyebrow: "Repair versus replacement",
    dek: "A motor kit can save you a ceiling repair. Check the model suffix and the metal housing dimensions before you order.",
    quickAnswer:
      "Consider a motor kit if the housing is sound, the fan moved enough air before the problem began and the manufacturer lists a match. Consider a whole fan if the housing is corroded, the fan was always too small or no matching parts are available. Check for a restricted duct or stuck damper before buying either.",
    principle:
      "A motor kit keeps the existing housing and duct. Check both before you order.",
    accent: "lime",
    steps: [
      {
        title: "Clean and inspect before pricing parts",
        detail:
          "Turn off the circuit at the breaker and verify power is off before cleaning. Follow the manufacturer’s maintenance instructions. If you can’t safely reach or isolate the unit, have a professional inspect it.",
      },
      {
        title: "Identify the fan model and housing",
        detail:
          "Start with your paperwork or a photo of the label. Include every letter after the number. Compare the specified metal housing width, length and depth with the manufacturer’s fit list. Measuring the decorative grille alone won’t tell you which motor plate fits.",
      },
      {
        title: "Verify the fan is large enough for the room",
        detail:
          "If the original fan was undersized, replacing only the motor with an equivalent assembly preserves the same basic limitation. Compare the required CFM with the existing fan and duct.",
      },
      {
        title: "Inspect the duct before installing a stronger fan",
        detail:
          "A larger fan on a small or restrictive duct can create more noise without delivering the expected airflow. Duct diameter, length, bends, and exterior termination belong in the decision.",
      },
      {
        title: "Choose the smallest repair that fixes the whole problem",
        detail:
          "A motor assembly is attractive when the rest of the system is correct. A complete fan replacement is better when it lets you correct airflow, noise, housing, and duct compatibility at the same time.",
      },
    ],
    sections: [
      {
        kicker: "A real fit check",
        title: "Will a Broan-NuTone motor kit fit my housing?",
        paragraphs: [
          "Imagine two fans with the same grille. One label reads 678-G and the other is too faded to read past 678. Only the first gives you enough information to find that model on the S97015162 list. You still need to confirm the housing size and finish. The kit does not include a cover.",
          "If all you know is that the old fan says 678, pause before ordering. Check the suffix with the manufacturer. If the label or housing is inaccessible, have the installer confirm the match before you pay for parts.",
        ],
      },
      {
        kicker: "Comparing noise ratings",
        title: "How much quieter is 1 sone than 2 sones?",
        paragraphs: [
          "The Home Ventilating Institute compares one sone to a quiet refrigerator. Two sones sounds about twice as loud. Compare models at the airflow you actually need. A low sound rating on a fan’s slowest setting tells you little about how it will sound at shower time if you need the higher setting.",
        ],
      },
      {
        kicker: "When full replacement makes sense",
        title: "Fixing several limitations at once can justify more work",
        paragraphs: [
          "A complete replacement becomes more compelling when the old unit is undersized, has a high original sone rating, uses an inadequate duct connection, has a damaged housing, or lacks available service parts. In that case the additional installation work can solve problems a motor swap would preserve.",
        ],
      },
    ],
    faq: [
      {
        question: "Is replacing a bathroom fan motor a normal repair?",
        answer:
          "Yes, for some models. Manufacturers sell compatible motor assemblies and upgrade kits for selected housings. Verify the exact model and compatibility before ordering.",
      },
      {
        question: "Should I install a higher CFM motor in the old housing?",
        answer:
          "Only if the manufacturer provides a compatible assembly and the housing and duct are designed for it. Improvised motor substitutions can create fit, airflow, noise, and electrical problems.",
      },
      {
        question: "What if the fan is quiet but the bathroom stays wet?",
        answer:
          "Treat that as an airflow or moisture control problem. Check CFM sizing, duct restriction, exterior discharge, makeup air, runtime, and other moisture sources before blaming the motor.",
      },
    ],
    sources: [
      {
        label: "Broan NuTone: Bathroom exhaust fan making noise",
        url: "https://broan-nutone.com/en-us/home/learn/my-bath-fan-sounds-like-a-lawnmower",
      },
      {
        label: "Broan-NuTone model and suffix identification",
        url: "https://broan-nutone.com/en-us/home/customer-service/locate-model-numbers",
      },
      { label: "Broan-NuTone S97015162 instructions and housing finish exclusions (PDF)", url: "https://broan-nutone.com/getmedia/cee72037-eba0-4568-8e99-75938f234178/Installation-Guide-S97015162-EN-FR.pdf?ext=.pdf" },
      { label: "Broan-NuTone S97015162 housing and compatibility list", url: "https://broan-nutone.com/en-us/accessory/s97015162" },
      { label: "Home Ventilating Institute guide to sones", url: "https://www.hvi.org/resources/publications/low-sone-fans/" },
      {
        label: "Home Ventilating Institute: Bathroom exhaust fans",
        url: "https://www.hvi.org/resources/publications/bathroom-exhaust-fans/",
      },
    ],
    relatedSlugs: [
      "fix-noisy-bathroom-exhaust-fan",
      "bathroom-exhaust-fan-cfm-sizing",
    ],
  },
  {
    slug: "air-purifier-cadr-room-size-guide",
    reviewedDate: "2026-12-19",
    reviewedDateLabel: "December 19, 2026",
    title: "What size air purifier do I need for my room?",
    metaTitle: "Air Purifier Size Calculator (CADR)",
    metaDescription:
      "Find the minimum air purifier CADR in CFM or m³/h for your room size, ceiling height and target air changes. Or check a model you already have in mind.",
    eyebrow: "Air purifier sizing",
    dek: "Use your room dimensions to find the clean air delivery rate (CADR) to look for when shopping, or check how quickly a particular purifier filters the room.",
    quickAnswer:
      "For a 300-square-foot room with an 8-foot ceiling, EPA’s table lists a minimum particle CADR of 195 CFM. Higher ceilings mean more air to filter. For an open floor plan, count the entire connected area you want the unit to serve.",
    quickGuide: {
      title: "Find the right number on the box",
      items: [
        { label: "Room size", detail: "Measure length, width and ceiling height in feet." },
        { label: "Shopping for a purifier", detail: "Choose Find required CADR in the calculator to size a unit for your target air changes per hour." },
        { label: "Particle CADR", detail: "Check the units. A rating of 400 m³/h is about 235 CFM." },
      ],
      next: { label: "Try the room size calculator ↓", href: "#room-calculator" },
    },
    principle:
      "Two rooms with the same floor area may need different purifiers. A higher ceiling adds more air to filter.",
    accent: "sage",
    steps: [
      {
        title: "Find the particle CADR",
        detail:
          "Use a recognized clean air delivery rate when available. CADR is a measure of clean particle filtered airflow. It does not by itself rate gas or VOC removal performance.",
      },
      {
        title: "Calculate room volume",
        detail:
          "Multiply room length by width by ceiling height. A 20 by 15 foot room with an 8 foot ceiling contains 2,400 cubic feet of air.",
      },
      {
        title: "Calculate equivalent air changes per hour",
        detail:
          "Use eACH = CADR in CFM × 60 ÷ room volume in cubic feet. A 235 CFM purifier in a 300 square foot room with an 8 foot ceiling provides about 5.9 equivalent air changes per hour at the rated airflow.",
      },
      {
        title: "Compare several room sizes instead of one marketing number",
        detail:
          "The same 235 CFM is about 3.5 eACH in 500 square feet with an 8 foot ceiling and about 1.8 eACH in 1,000 square feet. This makes the tradeoff between coverage and cleaning rate visible.",
      },
      {
        title: "Account for real operating conditions",
        detail:
          "CADR is typically associated with a high fan setting. Lower fan speeds, filter loading, room layout, door position, pollutant sources, and placement affect real performance.",
      },
    ],
    sections: [
      {
        kicker: "EPA sizing reference",
        title: "EPA's table provides a useful reality check",
        paragraphs: [
          "EPA lists minimum CADR estimates of 65 CFM for 100 square feet, 130 CFM for 200, 195 CFM for 300, 260 CFM for 400, 325 CFM for 500, and 390 CFM for 600, based on an 8 foot ceiling. The agency also notes that higher ceilings call for a larger unit.",
          "That table is not the only possible sizing method, but it is a useful neutral benchmark when manufacturer coverage claims use different test assumptions.",
        ],
      },
      {
        kicker: "Worked example",
        title: "What a 400 m³/h CADR means in ordinary rooms",
        paragraphs: [
          "A purifier rated at 400 m³/h supplies about 235 CFM. At an 8-foot ceiling height, that works out to about 5.9 equivalent air changes per hour in 300 square feet, 3.5 in 500 square feet, and 1.8 in 1,000 square feet. Use the calculator above to compare any model at your actual ceiling height.",
          "This is the airflow from the purifier alone at its rated setting, not a guarantee of actual room performance.",
        ],
      },
      {
        kicker: "Particles versus gases",
        title: "CADR does not settle every air quality question",
        paragraphs: [
          "EPA explains that CADR is a particle filtration metric. Gas and VOC removal depend on different filter media and do not have the same widely used consumer performance rating system. A purifier can therefore have a strong particle CADR without that number proving how quickly it removes formaldehyde, odors, or other gases.",
        ],
      },
    ],
    faq: [
      {
        question: "What is CADR?",
        answer:
          "Clean air delivery rate represents how much particle filtered air an air cleaner can deliver. Higher CADR generally supports a larger room or a higher cleaning rate in the same room.",
      },
      {
        question: "How do I find the CADR I need before buying a purifier?",
        answer:
          "Multiply the room volume in cubic feet by your target equivalent air changes per hour and divide by 60. For example, a 20 by 15 foot room with an 8 foot ceiling holds 2,400 cubic feet. A target of 5 equivalent air changes per hour calls for 200 CFM, or about 340 m³/h. The target you choose can give a different result from EPA’s floor area table.",
      },
      {
        question: "How do I calculate air changes per hour from CADR?",
        answer:
          "Convert CADR to cubic feet per minute if needed, multiply by 60, then divide by the room volume in cubic feet. The result is an equivalent air change rate attributable to the purifier at that airflow.",
      },
      {
        question: "Does a 1,700 square foot coverage claim mean the purifier cleans that space five times per hour?",
        answer:
          "Not necessarily. Coverage claims can be based on different time periods and assumptions. Use the CADR and room volume to calculate the equivalent air change rate you would actually expect from the rated clean airflow.",
      },
    ],
    sources: [
      {
        label: "U.S. EPA: Guide to air cleaners in the home",
        url: "https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home",
      },
      {
        label: "AHAM: Air cleaners and air changes per hour white paper",
        url: "https://ahamverifide.org/wp-content/uploads/2026/02/AHAM-White-Paper_Air-Cleaner-ACH_2025.pdf",
      },
      {
        label: "Dreame: AirPursue PM20 product specifications",
        url: "https://www.dreametech.com/products/pm20-air-purifier",
      },
    ],
    relatedSlugs: [
      "stop-drafts-from-windows-without-replacement",
      "prevent-bathroom-mold-growth-steps",
    ],
  },
];

export const featuredResourceSlugs = [
  "stop-drafts-from-windows-without-replacement",
  "fix-noisy-bathroom-exhaust-fan",
  "prevent-bathroom-mold-growth-steps",
];

export const featuredResources = featuredResourceSlugs
  .map((slug) => resources.find((resource) => resource.slug === slug))
  .filter((resource): resource is TroubleshootingResource => Boolean(resource));

export function getResource(slug: string) {
  return resources.find((resource) => resource.slug === slug);
}
