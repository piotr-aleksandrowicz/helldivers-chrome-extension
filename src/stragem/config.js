export default {
  // Random mode time bank (in centiseconds: 100 = 1 second)
  timeToBeat: 300,
  timeBonus: 50,
  // Scoring, see scoring.js
  scoring: {
    // points awarded per arrow, so longer stratagems are worth more
    basePerArrow: 10,
    // "par" time per interval between two arrows, in ms. Faster than par earns a speed bonus.
    parMsPerArrow: 350,
    // bonus = base * factor * (how far under par you were). 2 = up to +200% of base
    speedBonusFactor: 2,
  },
  successTexts: [
    "HOW'D YOU LIKE THE TASTE OF FREEDOM",
    'FOR PROSPERITY',
    'FREEDOM NEVER SLEEPS',
    "FREEDOM FOREVER",
    "HOW ABOUT NICE CUP OF LIBER TEA",
    "SAY HELLO TO DEMOCRACY",
    "HAHAHAHAHA HAHAHAHAHA",
    "FEELS GOOD",
    "ANOTHER ONE FOR SUPER EARTH",
    "YOUR FREEDOM HAS BEEN DELIVERED",
    "SUPER EARTH IS PROUD OF YOU",
    "DEMOCRACY FEELS GOOD, DOESN'T IT"
  ],
  failureTexts: [
    "SWEET LIBERTY, MY ARM",
    "CAN'T LIBERATE WITH THIS BROKEN ARM",
    "I NEED STIMS",
    "NO PAIN NO FREEDOM",
    "SUPER EARTH EXPECTED BETTER",
    "THIS GOES IN YOUR PERMANENT RECORD"
  ]
}
