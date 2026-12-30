import styles from "./FluidDefs.module.css";
/**
 * The SVG filters of the liquid effects, rendered once per document; elements point at them with
 * `filter: url(#…)`. The goo filter blurs, then thresholds alpha hard, so two nearby shapes merge
 * into one drop. The ripple displaces a picture by a noise animated by the filter itself.
 */
export function FluidDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" className={styles.definitions}>
      <defs>
        <filter id="fluid-goo" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
          />
        </filter>
        <filter id="fluid-ripple" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            data-slot="ripple-noise"
            type="fractalNoise"
            baseFrequency="0.012 0.02"
            numOctaves="2"
            seed="4"
            result="noise"
          >
            <animate
              attributeName="baseFrequency"
              begin="indefinite"
              dur="1.6s"
              from="0.012 0.02"
              to="0.018 0.014"
            />
          </feTurbulence>
          <feDisplacementMap
            data-slot="ripple-map"
            in="SourceGraphic"
            in2="noise"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          >
            <animate
              attributeName="scale"
              begin="indefinite"
              dur="1.6s"
              values="0;22;22;0"
              keyTimes="0;0.3125;0.4375;1"
              calcMode="spline"
              keySplines="0.22 1 0.36 1;0 0 1 1;0.16 1 0.3 1"
            />
          </feDisplacementMap>
        </filter>
      </defs>
    </svg>
  );
}
