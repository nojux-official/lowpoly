import React, { useRef, useEffect, FC, useState } from 'react';
import styled from 'styled-components';
import { rgba } from 'polished';
import theme from '../data/theme';
import Lowpoly from '../lib/Lowpoly';
import { SettingsState } from '../data/defaults';
import Loader from './Loader';

const StyledDisplay = styled.div`
  text-align: center;
  bottom: 0;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;

  @media screen and (min-width: 800px) {
    width: calc(100% - ${theme.controls.width});
  }
`;

const Canvas = styled.canvas`
  max-width: 100%;
  max-height: 100%;
  box-shadow: 0 2px 5px ${rgba('#000', 0.2)}, 0 5px 20px ${rgba('#000', 0.1)};
`;

const OutputImage = styled.img`
  max-width: 100%;
  max-height: 100%;
  box-shadow: 0 2px 5px ${rgba('#000', 0.2)}, 0 5px 20px ${rgba('#000', 0.1)};
`;

const RepeatPreview = styled.div<{ width: number; height: number }>`
  width: ${(props) => props.width}px;
  max-width: 100%;
  max-height: 100%;
  aspect-ratio: ${(props) => props.width} / ${(props) => props.height};
  background-repeat: repeat;
  background-size: 33.333333% 33.333333%;
  box-shadow: 0 2px 5px ${rgba('#000', 0.2)}, 0 5px 20px ${rgba('#000', 0.1)};
`;

const Display: FC<{
  settings: SettingsState;
  output: { png: string; svg: string };
  updateOutput: (output: { png: string; svg: string }) => void;
}> = ({ settings, output, updateOutput }) => {
  const canvas = useRef(null);
  const lowpoly = useRef(null);
  const [loading, setLoading] = useState(false);

  /**
   * Draw the source gradient or image
   * @param {CanvasRenderingContext2D} context Canvas context
   * @param {HTMLCanvasElement} elem Canvas element
   */
  const drawCanvas = async () => {
    const { geometry, colour, image, useImage, seamless, seed } = settings;

    const renderedOutput = await lowpoly.current.render({
      variance: geometry.variance,
      cellSize: geometry.cellSize,
      depth: geometry.depth,
      dither: geometry.dither,
      image,
      colours: colour,
      useImage,
      seamless,
      seed,
    });

    updateOutput(renderedOutput);
  };

  useEffect(() => {
    lowpoly.current = new Lowpoly(canvas.current);
  }, []);

  useEffect(() => {
    const func = async () => {
      await drawCanvas();
      setLoading(false);
    };

    if (loading) {
      func();
    }
  }, [loading]);

  useEffect(() => {
    setLoading(true);
  }, [
    settings.dimensions,
    settings.geometry,
    settings.colour,
    settings.image,
    settings.useImage,
    settings.seamless,
    settings.seed,
  ]);

  const { width, height } = settings.dimensions;
  const { repeatPreview } = settings;
  const outputWidth = width * (settings.seamless ? 2 : 1);
  const outputHeight = height * (settings.seamless ? 2 : 1);

  return (
    <StyledDisplay>
      {loading ? <Loader /> : null}
      {repeatPreview && output.png ? (
        <RepeatPreview
          width={outputWidth}
          height={outputHeight}
          style={{ backgroundImage: `url("${output.png}")` }}
        />
      ) : null}
      {!repeatPreview && output.png ? <OutputImage src={output.png} /> : null}
      <Canvas
        ref={canvas}
        width={width}
        height={height}
        style={{ display: output.png ? 'none' : undefined }}
      />
    </StyledDisplay>
  );
};

export default Display;
