'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { AQI_THRESHOLDS } from '@/lib/constants';

interface DataPoint {
  hour: number;
  aqi: number;
}

interface Props {
  baseAQI: number;
}

// Generate 24-hour mock history based on a base AQI
function generate24hHistory(baseAQI: number): DataPoint[] {
  return Array.from({ length: 24 }, (_, i) => {
    // Morning spike (rush hour 7-9am), evening spike (5-8pm)
    const morningBoost = Math.exp(-((i - 8) ** 2) / 4) * 40;
    const eveningBoost = Math.exp(-((i - 18) ** 2) / 5) * 35;
    const nightDip = i < 5 || i > 22 ? -20 : 0;
    const noise = (Math.random() - 0.5) * 25;
    return {
      hour: i,
      aqi: Math.max(5, Math.round(baseAQI + morningBoost + eveningBoost + nightDip + noise)),
    };
  });
}

export default function AQIChart({ baseAQI }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const data = generate24hHistory(baseAQI);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 10, right: 12, bottom: 24, left: 36 };
    const width = svgRef.current.clientWidth - margin.left - margin.right;
    const height = svgRef.current.clientHeight - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear().domain([0, 23]).range([0, width]);
    const maxAQI = Math.max(...data.map((d) => d.aqi), 150);
    const y = d3.scaleLinear().domain([0, maxAQI]).range([height, 0]);

    // AQI zone bands
    const zones = [
      { min: 0,   max: 50,  color: '#00e40015' },
      { min: 50,  max: 100, color: '#ffff0012' },
      { min: 100, max: 150, color: '#ff7e0012' },
      { min: 150, max: 200, color: '#ff000012' },
      { min: 200, max: 300, color: '#8f3f9712' },
      { min: 300, max: maxAQI + 50, color: '#7e002212' },
    ];

    zones.forEach(({ min, max, color }) => {
      g.append('rect')
        .attr('x', 0)
        .attr('y', y(Math.min(max, maxAQI)))
        .attr('width', width)
        .attr('height', y(min) - y(Math.min(max, maxAQI)))
        .attr('fill', color);
    });

    // Grid lines
    y.ticks(4).forEach((tick) => {
      g.append('line')
        .attr('x1', 0).attr('x2', width)
        .attr('y1', y(tick)).attr('y2', y(tick))
        .attr('stroke', 'rgba(255,255,255,0.06)')
        .attr('stroke-width', 1);
    });

    // Area gradient
    const defs = svg.append('defs');
    const gradient = defs.append('linearGradient')
      .attr('id', 'areaGrad')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '0%').attr('y2', '100%');

    gradient.append('stop').attr('offset', '0%').attr('stop-color', getAQIColorForValue(data.reduce((s, d) => s + d.aqi, 0) / data.length)).attr('stop-opacity', 0.5);
    gradient.append('stop').attr('offset', '100%').attr('stop-color', '#050a14').attr('stop-opacity', 0.1);

    // Area
    const area = d3.area<DataPoint>()
      .x((d) => x(d.hour))
      .y0(height)
      .y1((d) => y(d.aqi))
      .curve(d3.curveCatmullRom.alpha(0.5));

    g.append('path')
      .datum(data)
      .attr('fill', 'url(#areaGrad)')
      .attr('d', area);

    // Line
    const line = d3.line<DataPoint>()
      .x((d) => x(d.hour))
      .y((d) => y(d.aqi))
      .curve(d3.curveCatmullRom.alpha(0.5));

    const avgAQI = data.reduce((s, d) => s + d.aqi, 0) / data.length;
    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', getAQIColorForValue(avgAQI))
      .attr('stroke-width', 2)
      .attr('d', line);

    // X-axis
    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(
        d3.axisBottom(x)
          .ticks(6)
          .tickFormat((d) => {
            const h = Number(d);
            return h === 0 ? '12am' : h === 12 ? '12pm' : h > 12 ? `${h - 12}pm` : `${h}am`;
          })
      )
      .call((g) => g.select('.domain').remove())
      .call((g) => g.selectAll('line').remove())
      .call((g) => g.selectAll('text').attr('fill', 'rgba(255,255,255,0.4)').attr('font-size', '9px'));

    // Y-axis
    g.append('g')
      .call(d3.axisLeft(y).ticks(4))
      .call((g) => g.select('.domain').remove())
      .call((g) => g.selectAll('line').remove())
      .call((g) => g.selectAll('text').attr('fill', 'rgba(255,255,255,0.4)').attr('font-size', '9px'));

    // Current time marker (hour 14 = now for demo)
    const nowHour = new Date().getHours();
    g.append('line')
      .attr('x1', x(nowHour)).attr('x2', x(nowHour))
      .attr('y1', 0).attr('y2', height)
      .attr('stroke', 'rgba(255,255,255,0.3)')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3,3');

    g.append('text')
      .attr('x', x(nowHour))
      .attr('y', -2)
      .attr('text-anchor', 'middle')
      .attr('fill', 'rgba(255,255,255,0.5)')
      .attr('font-size', '8px')
      .text('Now');

  }, [data, baseAQI]);

  return (
    <svg
      ref={svgRef}
      className="w-full"
      style={{ height: '100px' }}
    />
  );
}

function getAQIColorForValue(aqi: number): string {
  for (const t of AQI_THRESHOLDS) {
    if (aqi <= t.max) return t.hex;
  }
  return '#7e0023';
}
