// Global tuning values for Neon Dash 3D.
// Units: 1 unit = 1 block. Time in seconds.

// ---- Simulation -----------------------------------------------------------
export const PHYSICS_HZ = 240; // fixed physics rate (independent of display Hz)
export const FIXED_DT = 1 / PHYSICS_HZ;
export const MAX_FRAME_TIME = 0.25;

// ---- Player movement ------------------------------------------------------
export const PLAYER_SIZE = 1;
export const SPEED = 10.4; // base 1x horizontal speed (blocks / s)

export const SPEED_MULTS = {
  0.5: 0.72, // Slow (Orange)
  1: 1.0,    // Normal (Blue)
  2: 1.28,   // Fast (Green)
  3: 1.54,   // Very Fast (Pink)
};

const JUMP_HEIGHT = 2.15;
const JUMP_AIRTIME = 0.44;

export const GRAVITY = (8 * JUMP_HEIGHT) / (JUMP_AIRTIME * JUMP_AIRTIME);
export const JUMP_VELOCITY = (4 * JUMP_HEIGHT) / JUMP_AIRTIME;
export const PAD_VELOCITY = 27; // yellow jump pad launch (~4.1 blocks high)
export const HIGH_PAD_VELOCITY = 33.5; // pink high jump pad launch (~5.5 blocks high)
export const MAX_FALL_SPEED = 32;
export const CEILING_Y = 9.0; // visible ceiling boundary for corridor modes & inverted gravity

// ---- Jump Orbs ------------------------------------------------------------
export const ORB_YELLOW_VY = JUMP_VELOCITY; // full mid-air jump
export const ORB_PINK_VY = 14.5; // compact mid-air hop
export const ORB_BLUE_KICK = 5.5; // vertical kick when flipping gravity mid-air

// ---- Vehicle mode physics -------------------------------------------------
// Recalibrated agile Geometry Dash Ship feel
export const SHIP_THRUST = 62; // snappy, immediate lift while holding
export const SHIP_GRAVITY = 38; // responsive glide when released
export const SHIP_MAX_VY = 10.5; // precise vertical clamp for tight corridors

export const UFO_IMPULSE = 14.5; // Flappy-style single-tap mid-air impulse
export const UFO_GRAVITY = 48;
export const UFO_MAX_VY = 18;

export const WAVE_SIZE = 0.68; // slightly smaller forgiving hitbox for Wave dart mode

export const BALL_GRAVITY = 72; // crisp gravity flip between floor and ceiling
export const BALL_FLIP_KICK = 4.5;
export const BALL_MAX_VY = 26;

export const ROBOT_INITIAL_VY = 11.4; // short tap low hop
export const ROBOT_BOOST_ACCEL = 44; // extra lift while holding
export const ROBOT_MAX_BOOST_TIME = 0.36; // max hold duration (~0.36s)

// ---- Dash mechanic --------------------------------------------------------
export const DASH_DURATION = 0.18;
export const DASH_SPEED_MULT = 1.65;
export const DASH_COOLDOWN = 1.25;

// ---- Game-feel helpers ----------------------------------------------------
export const JUMP_BUFFER_TIME = 0.12; // press up to 120 ms before landing (also buffers Ball/Spider/Orbs)
export const COYOTE_TIME = 0.055;

// ---- Forgiving hitboxes ---------------------------------------------------
export const LAND_TOLERANCE = 0.32;
export const SOLID_KILL_INSET_X = 0.15;
export const SOLID_KILL_INSET_Y = 0.18;
export const HAZARD_PLAYER_INSET = 0.08;
export const CEILING_GRACE = 0.18;

// ---- Visual ---------------------------------------------------------------
export const ROTATION_SPEED = Math.PI / JUMP_AIRTIME;
export const ROTATION_SNAP_RATE = 28;

// ---- Flow -----------------------------------------------------------------
export const DEATH_RESTART_DELAY = 0.38;
export const BLOCKS_PER_BEAT = 4;
export const BPM = (SPEED / BLOCKS_PER_BEAT) * 60;
