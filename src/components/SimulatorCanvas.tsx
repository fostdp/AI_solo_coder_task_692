import { useEffect, useRef } from 'react';
import { useSimulatorStore } from '../store/simulatorStore';

export default function SimulatorCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const wheelAngleRef = useRef<number>(0);
  const sieveOffsetRef = useRef<number>(0);
  const timeRef = useRef<number>(0);

  const { waterFlow, meshSize, processingResult, swingAmplitude, sieveAngle } = useSimulatorStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      timeRef.current += 0.016;

      const wheelSpeed = (processingResult?.transmission.wheelRotationSpeed ?? 0) * 0.5;
      wheelAngleRef.current += wheelSpeed * 0.02;

      const sieveSpeed = processingResult?.transmission.sieveSwingSpeed ?? 0;
      sieveOffsetRef.current = Math.sin(timeRef.current * sieveSpeed * 2) * swingAmplitude * 200;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      drawBackground(ctx, canvas.width, canvas.height);
      drawWaterFlow(ctx, canvas.width, canvas.height, waterFlow);
      drawWaterWheel(ctx, canvas.width / 2 - 200, 280, wheelAngleRef.current);
      drawTransmission(ctx, canvas.width / 2 - 200, 280, canvas.width / 2 + 100, 320);
      drawSieveMachine(ctx, canvas.width / 2 + 100, 320, sieveOffsetRef.current, meshSize, sieveAngle);
      drawFlour(ctx, canvas.width / 2 + 100, 400, processingResult?.sifting.flourFineness ?? 0);

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [waterFlow, meshSize, swingAmplitude, sieveAngle, processingResult]);

  return (
    <canvas
      ref={canvasRef}
      width={900}
      height={500}
      className="w-full h-full rounded-lg shadow-xl"
      style={{ background: 'linear-gradient(to bottom, #f5f0e6, #e8dcc8)' }}
    />
  );
}

function drawBackground(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#87CEEB');
  gradient.addColorStop(0.6, '#B0E0E6');
  gradient.addColorStop(1, '#DEB887');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#8B7355';
  ctx.fillRect(0, height - 80, width, 80);

  ctx.fillStyle = '#6B5344';
  for (let i = 0; i < width; i += 40) {
    ctx.fillRect(i, height - 80, 20, 5);
  }
}

function drawWaterFlow(ctx: CanvasRenderingContext2D, width: number, height: number, flow: number) {
  const flowIntensity = Math.min(flow / 100, 1);

  ctx.fillStyle = '#4A90D9';
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(width * 0.2, 100, width * 0.3, 180);
  ctx.lineTo(width * 0.3, 250);
  ctx.quadraticCurveTo(width * 0.2, 220, 0, 200);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + flowIntensity * 0.4})`;
  const time = Date.now() / 100;
  for (let i = 0; i < 8 + flowIntensity * 15; i++) {
    const x = ((time * (2 + flowIntensity * 3) + i * 30) % (width * 0.3));
    const y = 160 + Math.sin(time + i) * 20;
    ctx.beginPath();
    ctx.arc(x, y, 3 + Math.random() * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = `rgba(100, 180, 255, ${0.5 + flowIntensity * 0.3})`;
  ctx.lineWidth = 2;
  for (let i = 0; i < 5 + flowIntensity * 8; i++) {
    const x = ((time * 3 + i * 50) % (width * 0.25)) + 10;
    const y = 170 + i * 8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 20, y + 5);
    ctx.stroke();
  }
}

function drawWaterWheel(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const wheelRadius = 100;

  ctx.strokeStyle = '#5D4037';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(0, 0, wheelRadius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#8D6E63';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, wheelRadius - 15, 0, Math.PI * 2);
  ctx.stroke();

  const bucketCount = 12;
  for (let i = 0; i < bucketCount; i++) {
    const bucketAngle = (i / bucketCount) * Math.PI * 2;
    const bx = Math.cos(bucketAngle) * wheelRadius;
    const by = Math.sin(bucketAngle) * wheelRadius;

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(bucketAngle + Math.PI / 2);

    ctx.fillStyle = '#6D4C41';
    ctx.beginPath();
    ctx.moveTo(-15, -20);
    ctx.lineTo(15, -20);
    ctx.lineTo(12, 15);
    ctx.lineTo(-12, 15);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#4E342E';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(74, 144, 217, 0.7)';
    ctx.beginPath();
    ctx.ellipse(0, 5, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  for (let i = 0; i < 8; i++) {
    const spokeAngle = (i / 8) * Math.PI * 2;
    ctx.strokeStyle = '#5D4037';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(spokeAngle) * (wheelRadius - 20), Math.sin(spokeAngle) * (wheelRadius - 20));
    ctx.stroke();
  }

  ctx.fillStyle = '#3E2723';
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5D4037';
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  ctx.fillStyle = '#5D4037';
  ctx.fillRect(x - 15, y, 30, 120);
  ctx.fillRect(x - 80, y + 100, 160, 20);

  ctx.fillStyle = '#4E342E';
  ctx.fillRect(x - 90, y + 20, 25, 100);
  ctx.fillRect(x + 65, y + 20, 25, 100);
}

function drawTransmission(
  ctx: CanvasRenderingContext2D,
  wheelX: number,
  wheelY: number,
  sieveX: number,
  sieveY: number
) {
  ctx.strokeStyle = '#5D4037';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(wheelX, wheelY);
  ctx.lineTo(wheelX + 50, wheelY);
  ctx.lineTo(wheelX + 50, sieveY);
  ctx.lineTo(sieveX - 50, sieveY);
  ctx.stroke();

  ctx.fillStyle = '#8D6E63';
  ctx.beginPath();
  ctx.arc(wheelX + 50, wheelY + 30, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5D4037';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#6D4C41';
  ctx.fillRect(wheelX + 47, wheelY + 35, 6, 50);

  const time = Date.now() / 200;
  ctx.strokeStyle = '#8B7355';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const offset = ((time + i * 20) % 40) - 10;
    ctx.beginPath();
    ctx.moveTo(wheelX + 40, wheelY + 50 + offset);
    ctx.lineTo(wheelX + 60, wheelY + 55 + offset);
    ctx.stroke();
  }
}

function drawSieveMachine(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  offset: number,
  meshSize: number,
  sieveAngle: number
) {
  ctx.fillStyle = '#5D4037';
  ctx.fillRect(x - 80, y + 50, 160, 80);
  ctx.fillRect(x - 90, y + 30, 20, 100);
  ctx.fillRect(x + 70, y + 30, 20, 100);

  ctx.save();
  ctx.translate(x + offset, y);
  ctx.rotate((sieveAngle * Math.PI) / 180);

  ctx.fillStyle = '#8D6E63';
  ctx.fillRect(-70, -20, 140, 50);

  ctx.strokeStyle = '#5D4037';
  ctx.lineWidth = 4;
  ctx.strokeRect(-70, -20, 140, 50);

  ctx.strokeStyle = '#A1887F';
  ctx.lineWidth = 1;
  const meshDensity = Math.max(3, Math.floor(meshSize / 15));
  for (let i = -65; i <= 65; i += meshDensity) {
    ctx.beginPath();
    ctx.moveTo(i, -15);
    ctx.lineTo(i, 25);
    ctx.stroke();
  }
  for (let j = -15; j <= 25; j += meshDensity) {
    ctx.beginPath();
    ctx.moveTo(-65, j);
    ctx.lineTo(65, j);
    ctx.stroke();
  }

  ctx.fillStyle = '#D7CCC8';
  for (let i = 0; i < 15; i++) {
    const px = -50 + Math.random() * 100;
    const py = -10 + Math.random() * 30;
    ctx.beginPath();
    ctx.arc(px, py, 2 + Math.random() * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#6D4C41';
  ctx.beginPath();
  ctx.moveTo(-50, -35);
  ctx.lineTo(0, -70);
  ctx.lineTo(50, -35);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#BCAAA4';
  ctx.beginPath();
  ctx.moveTo(-30, -45);
  ctx.quadraticCurveTo(0, -60, 30, -45);
  ctx.lineTo(25, -35);
  ctx.lineTo(-25, -35);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  ctx.fillStyle = 'rgba(215, 204, 200, 0.6)';
  for (let i = 0; i < 20; i++) {
    const px = x - 50 + Math.random() * 100 + offset * 0.3;
    const py = y + 40 + Math.random() * 40;
    ctx.beginPath();
    ctx.arc(px, py, 1.5 + Math.random() * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFlour(ctx: CanvasRenderingContext2D, x: number, y: number, fineness: number) {
  const particleSize = Math.max(1, (200 - fineness) / 30);

  ctx.fillStyle = '#FAFAFA';
  ctx.beginPath();
  ctx.ellipse(x, y + 30, 60, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F5F5F5';
  ctx.beginPath();
  ctx.ellipse(x, y + 28, 50, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#E0E0E0';
  for (let i = 0; i < 30; i++) {
    const px = x - 40 + Math.random() * 80;
    const py = y + 20 + Math.random() * 20;
    ctx.beginPath();
    ctx.arc(px, py, particleSize * (0.5 + Math.random() * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#8D6E63';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 65, y + 10);
  ctx.lineTo(x - 65, y + 45);
  ctx.lineTo(x + 65, y + 45);
  ctx.lineTo(x + 65, y + 10);
  ctx.stroke();
}
