import './HeroClouds.css'

const CLOUD_SHAPES = {
  a: {
    width: 165,
    height: 44,
    d: 'M5.50311 31.3249C-9.76629 25.9806 10.1804 19.3006 23.6228 16.239C24.8751 15.9538 26.0983 15.572 27.2803 15.0696L58.987 1.59341C63.201 -0.197658 67.9019 -0.488535 72.3046 0.769369L87.3067 5.05567C89.0935 5.5662 90.9428 5.8252 92.8011 5.8252H97.5814C101.398 5.8252 105.086 7.20443 107.966 9.70881C112.307 13.4832 118.525 14.8305 124.25 15.3862C131.053 16.0466 141.261 18.4032 155 24.3249C178.2 34.3249 153 39.8249 137.5 41.3249L101.992 43.7241C100.999 43.7912 100.002 43.7841 99.0097 43.7028L70 41.3249C54.3344 38.6583 21.5031 36.9249 5.50311 31.3249Z',
  },
  b: {
    width: 153,
    height: 51,
    d: 'M138.468 21.0696H117.074C113.576 21.0696 110.313 19.2095 107.69 16.8951C102.361 12.1932 91.7606 5.81055 74.0761 1.58319C57.4052 -2.40184 47.7563 1.80056 42.8503 6.83889C39.7163 10.0575 35.8461 13.275 31.3537 13.275H25.5513C23.5721 13.275 21.6374 13.8623 19.9923 14.9625L4.29933 25.4572C-0.827515 28.8857 -1.60506 36.0658 3.25244 39.8664C8.71625 44.1413 15.9411 48.6348 22.5156 49C49.5156 50.5 109.016 51.5 131.615 49C137.334 48.3673 143.815 45.0026 148.983 41.6973C154.196 38.3627 154.173 31.107 149.411 27.1555L144.853 23.3737C143.058 21.8846 140.8 21.0696 138.468 21.0696Z',
  },
  c: {
    width: 175,
    height: 46,
    d: 'M121.075 43C103.51 43 87.075 45.5 59.575 45.5L26.075 43C26.075 43 1.10908 41.8788 0.0749528 36.1894C-0.959169 30.5 8.89457 22.1932 18.075 19C26.0796 16.2158 38.8236 20.0916 42.46 21.3145C43.0904 21.5265 43.7672 21.4418 44.3142 21.0637C49.081 17.7688 72.7741 1.94202 90.5135 0.188574C109.464 -1.6846 137.191 10.964 141.646 13.0684C142.056 13.2622 142.366 13.5856 142.559 13.996L145.81 20.8782C146.046 21.3788 146.48 21.759 147.007 21.9282L173.199 30.3397C175.197 30.9814 175.002 33.961 172.944 34.3739C155.977 37.778 136.152 43 121.075 43Z',
  },
}

const CLOUD_TRAVEL = 760

function CloudShape({ shape, x, cy, scale, fillOpacity }) {
  const { width, height, d } = CLOUD_SHAPES[shape]
  return (
    <g transform={`translate(${x} ${cy}) scale(${scale})`}>
      <path d={d} fill="#fff" fillOpacity={fillOpacity} transform={`translate(${-width / 2} ${-height / 2})`} />
    </g>
  )
}

function Cloud({ shape, startX, cy, scale = 1, duration, delay = '0s', fillOpacity }) {
  return (
    <g
      className="hero2-clouds__track"
      style={{ '--duration': duration, '--delay': delay, '--travel': `${CLOUD_TRAVEL}px` }}
    >
      <CloudShape shape={shape} x={startX} cy={cy} scale={scale} fillOpacity={fillOpacity} />
      <CloudShape shape={shape} x={startX - CLOUD_TRAVEL} cy={cy} scale={scale} fillOpacity={fillOpacity} />
    </g>
  )
}

export default function HeroClouds({ fillOpacity = 1, scale = 1, className }) {
  return (
    <svg
      className={`hero2-clouds${className ? ` ${className}` : ''}`}
      viewBox="0 0 678 251"
      preserveAspectRatio="xMinYMid slice"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g clipPath="url(#hero2-clouds-clip)">
        <Cloud shape="a" startX={-40} cy={70} scale={0.85 * scale} duration="24s" delay="0s" fillOpacity={fillOpacity} />
        <Cloud shape="b" startX={213} cy={95} scale={0.78 * scale} duration="24s" delay="0s" fillOpacity={fillOpacity} />
        <Cloud shape="c" startX={467} cy={62} scale={0.92 * scale} duration="24s" delay="0s" fillOpacity={fillOpacity} />
      </g>
      <defs>
        <clipPath id="hero2-clouds-clip">
          <rect width="678" height="251" />
        </clipPath>
      </defs>
    </svg>
  )
}
