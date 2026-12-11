import { SCENE_DEFS } from '../../lib/scene';

/** Shared gradients and filters used by every cavern drawing on the page. */
export default function SceneDefs() {
  return (
    <svg className="hk-defs" aria-hidden="true" focusable="false">
      <defs dangerouslySetInnerHTML={{ __html: SCENE_DEFS }} />
    </svg>
  );
}
