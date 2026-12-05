import React from "react";
import { FitText } from "../components/FitText";
import { ActionButton } from "../components/ActionButton";

export const NotFoundPage: React.FC = () => {
  return (
    <div className="km-404-page">
      <main className="km-main">
        <section className="km-404-section">
          <div className="km-404-display">
            <p className="preset-body-upper">PAGE NOT FOUND / 404</p>
            <FitText as="h1" letterSpacing="-0.04em" lineHeight="1em">
              ERROR 404
            </FitText>
          </div>

          <div className="km-404-bottom">
            <p className="preset-hero-intro km-404-msg">
              THE PAGE YOU’RE LOOKING FOR HAS MOVED, DISAPPEARED, OR NEVER
              EXISTED.
            </p>

            <div className="km-404-spacer" />

            <div className="km-404-btn">
              <ActionButton label="Back home" href="/" external={false} />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
