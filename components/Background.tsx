"use client";

import { useEffect, useRef } from "react";

const vertexShaderSource = `
  attribute vec2 position;
  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragmentShaderSource = `
  #extension GL_OES_standard_derivatives : enable
  precision highp float;
  uniform vec2 u_resolution;
  uniform float u_time;

  // 2D Random
  vec2 random2(vec2 st){
      st = vec2( dot(st,vec2(127.1,311.7)),
                dot(st,vec2(269.5,183.3)) );
      return -1.0 + 2.0*fract(sin(st)*43758.5453123);
  }

  // 2D Noise based on Morgan McGuire @morgan3d
  // https://www.shadertoy.com/view/4dS3Wd
  float noise(vec2 st) {
      vec2 i = floor(st);
      vec2 f = fract(st);

      vec2 u = f*f*(3.0-2.0*f);

      return mix( mix( dot( random2(i + vec2(0.0,0.0) ), f - vec2(0.0,0.0) ),
                       dot( random2(i + vec2(1.0,0.0) ), f - vec2(1.0,0.0) ), u.x),
                  mix( dot( random2(i + vec2(0.0,1.0) ), f - vec2(0.0,1.0) ),
                       dot( random2(i + vec2(1.0,1.0) ), f - vec2(1.0,1.0) ), u.x), u.y);
  }

  // Fractal Brownian Motion
  #define OCTAVES 4
  float fbm(vec2 st) {
      float value = 0.0;
      float amplitude = 0.5;
      for (int i = 0; i < OCTAVES; i++) {
          value += amplitude * noise(st);
          st *= 2.0;
          amplitude *= 0.5;
      }
      return value;
  }

  void main() {
      vec2 st = gl_FragCoord.xy / u_resolution.xy;
      st.x *= u_resolution.x / u_resolution.y;

      // Create base noise scale and movement
      vec2 pos = st * 3.5; // Scale of the chaotic system
      
      // Moving noise coordinates over time for animation
      float n = fbm(pos + vec2(u_time * 0.02, u_time * 0.03));
      
      // Topographic equations
      float contourCount = 12.0;
      float lines = n * contourCount;
      
      // Calculate continuous distance to the nearest integer boundary (the contour line)
      float distToLine = abs(fract(lines + 0.5) - 0.5);
      
      // Use screen-space derivatives to normalize distance to pixel units
      float df = fwidth(lines);
      float pixelDist = distToLine / df;
      
      // Draw a sharp, uniform line with anti-aliasing (approx 0.5px thick)
      // LINE THICKNESS CONTROL: Lower this to make lines thinner (e.g., 0.3)
      float lineThickness = 0.35;
      float line = smoothstep(lineThickness + 0.5, lineThickness - 0.5, pixelDist);
      
      // The user wants black background and "greyish dull lines"
      // Background color: deep dark almost black
      vec3 bgColor = vec3(0.03, 0.03, 0.04);
      
      // Line color: greenish dull lines (emerald-tinted)
      vec3 lineColor = vec3(0.12, 0.22, 0.15);
      
      // The 'line' works identically as a mask over the background
      float contourMask = line;
      
      // Add a subtle vignette / variation if desired
      vec3 finalColor = mix(bgColor, lineColor, contourMask * 0.5); // 0.5 for dullness
      
      gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export default function Background() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!(gl instanceof WebGLRenderingContext)) return;

    // Enable standard derivatives for fwidth
    gl.getExtension("OES_standard_derivatives");

    // Helper functions to compile shader and link program
    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader compile error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compileShader(gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource);

    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    if (!program) return;

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Program link error:", gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    // Set up geometry: full screen quad
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    const positions = [
      -1.0, -1.0,
       1.0, -1.0,
      -1.0,  1.0,
      -1.0,  1.0,
       1.0, -1.0,
       1.0,  1.0,
    ];
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

    const positionLocation = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    // Get uniform locations
    const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    const timeLocation = gl.getUniformLocation(program, "u_time");

    // Animation loop
    let animationFrameId: number;
    let startTime = Date.now();

    const render = () => {
      // Handle resize
      const displayWidth = canvas.clientWidth;
      const displayHeight = canvas.clientHeight;
      if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        canvas.width = displayWidth;
        canvas.height = displayHeight;
        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      }

      gl.uniform2f(resolutionLocation, gl.canvas.width, gl.canvas.height);
      
      // SPEED CONTROL here:
      const ANIMATION_SPEED = 0.6; // Default was ~1.0
      
      const currentTime = ((Date.now() - startTime) / 1000.0) * ANIMATION_SPEED;
      gl.uniform1f(timeLocation, currentTime);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full -z-10 pointer-events-none"
    />
  );
}
