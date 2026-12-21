# Anatomical reference register
Reference links are for inspection, not licensed texture assets. No claim of measured 3D scans or actual Sutherland population.
Sources:
- A: https://4h.uada.edu/youth/opportunities/4H%20Sport%20Fishing%20-%202025%20State%20Study%20Guide%20for%20State%20O-Rama.pdf#page=3 (photographic side views)
- B: https://georgiawildlife.com/Fishing/Identification?cat=2
- C: https://www.eregulations.com/georgia/fishing/freshwater-fish-identification
- D: https://public.websites.umich.edu/pwebb/LesChen/species.html
- E: https://content.govdelivery.com/accounts/FLFFWCC/bulletins/1a2feb5
- F: https://secure.in.gov/dnr/kids/get-up-and-go-outside/identifying-things-in-the-wild/fish-id
- G: https://lakework.com/resources/fish-i-d-gallery

| Simulation species | Side-view anatomy targets | Sources |
|---|---|---|
| Largemouth bass (Bertha, Henry, all ages) | Jaw behind eye, notched dorsal, irregular lateral pigment, pale belly | A,G |
| Bluegill | Deep narrow body, small mouth, dark opercular flap, soft dorsal spot | A,D |
| Black crappie | Deep compressed trunk, 7–8 dorsal spines, irregular spots, substantial anal fin | A,D |
| Channel catfish | Scaleless skin, barbels, deeply forked tail, rounded anal margin | F,G |
| Common carp | Large scales, long dorsal, inferior mouth and barbels | B,D |
| Rainbow trout | Streamlined trunk, adipose fin, lateral pink coloration and fine dark spots | C,D,F |
| Shad | Candidate threadfin: shoulder spot, pointed snout, extended dorsal ray; gizzard alternative has blunt snout | C,E |
| Shiner | Candidate golden shiner: curved lateral line, forked tail, oblique mouth | D,G |

Shad and shiner taxonomic identities require confirmation; do not silently relabel the simulation. Trophy weights are authored scenarios, not measured specimens.
## View acceptance checklist
For each species: side silhouette, frontal jaw and eye placement, dorsal cross-section, three-quarter fin attachment, close-up skin, swimming sequence. Side references above are identified; matched photographic frontal and overhead specimens are NOT yet verified. Cross sections remain artist estimates until those references are obtained. No claim of completed multi-angle reference acquisition or photorealism.
## Species silhouette refinement
Additional diagnostic references (not copied assets):
- Missouri Department of Conservation: https://mdc.mo.gov/discover-nature/field-guide/black-crappie — joined dorsal sections, concave head, 7–8 dorsal spines.
- Missouri Department of Conservation: https://mdc.mo.gov/discover-nature/field-guide/bluegill — distinct opercular flap, ten spines and pointed pectorals.
- Missouri Department of Conservation: https://mdc.mo.gov/discover-nature/field-guide/common-carp — long dorsal fin, barbels.
- Missouri Department of Conservation: https://mdc.mo.gov/magazines/missouri-conservationist/2023-02/wild-guide-rainbow-trout — adipose fin, fine scales, spots.
- Florida Museum: https://www.floridamuseum.ufl.edu/discover-fish/florida-fishes-gallery/largemouth-bass/ — adult jaw, pigmentation, body profile.
Original procedural skin and estimated cross-sections remain artistic reconstructions. Offline side and front-quarter render checks exposed uniform tail shapes, separated panfish dorsal sections, flattened fins and mismatched compact eyes; the release changes address those defects, not photographic accuracy. Final live-browser, physical mobile-device and multi-angle photo comparisons remain separate acceptance gates.

## Unified realism refinement
Reference inspection: Florida Museum largemouth bass specimen photography (link above), Texas Commission on Environmental Quality aquatic monitoring fish identification photograph, page 31 (https://www.tceq.texas.gov/assets/public/waterquality/swqm/monitor/training/biological/day3/Fish_SR.pdf#page=31), and underwater largemouth side-profile photography (https://www.themeateater.com/fish/freshwater/how-to-catch-giant-bass-on-giant-worms). These are inspection references only; no copyrighted photo pixels copied into the model.
The ordinary largemouth and trophy now use the same split-jaw sculpt with different artist-estimated cross sections, independent pigmentation, and bounded geometry budgets. Fin membranes share original ray/opacity atlases; detailed species have synchronized rear-body morph and tail-root motion, mobile individuals avoid double tail bending, and school instances retain static geometry. The gallery switches living actors without resetting the reservoir. Scientific measurements, physical iPhone testing and subjective photorealistic comparison remain separate acceptance checks.

## Observation realism release
- Compared the owner's IMG_2753–IMG_2761 older in-lake screenshots against the latest Chromium and direct WebKit frames. The earlier screenshots are baseline renders, not biological reference photos. The current raw WebGL captures are complete (no blank compositor tiles), but scales and facial detail remain visually soft at normal tracking distance.
- Real-fish visual targets include an underwater largemouth side profile (https://www.petri-heil.ch/index.php?cmspath=de%2Fgeheimnisvolle-barschartige--899), in addition to the identification documents above. Original procedural pigment and tangent-normal maps now distinguish overlapping bass/carp scales, fine trout/panfish relief and smooth catfish skin. These are not copied photographic skins or measured scans.
- Named non-bass actors now animate subtle opercular expansion in both idle and swimming clips, synchronized with the gill seam geometry. The trophy gallery exposes safe side/front-quarter and near/far observation controls without changing lake ecology or reloading the iframe; the biological readout is outside the glass.
- Acceptance gates: local geometry/map/animation regressions; both mobile-profile browsers; direct WebGL captures of all seven trophy fish in a single living scene; no shader or context loss; visual review of actual captures; physical iPhone review after publication. Automated integrity tests do not certify scientific predictive accuracy or photorealism.

Direct WebKit comparison on 15eb84c6 exposed a false, bright lateral shading seam on the split animated bass jaw/body surface with the tangent-space map. Stage V and the adult split rig now retain the prior stable derivative bump field, with the improved original albedo/roughness; the seamless non-bass skins keep the tangent-normal relief. Inspect the replacement browser frames before approval.

The WebKit replacement on 11dd8d3f still displayed the bright band under one free-swim angle; the close-up gallery and Chromium captures of all seven legends were intact. Because the normal-only fallback did not isolate its cause, restore the exact previously inspected bass atlas from 60ef7a53 without reverting the non-bass normal maps, snouts, respiration or gallery work. This is a controlled isolation, not proof that the WebKit discrepancy is fixed.

## Realism 6A: scale, silhouette and movement
- Reference: Florida Museum largemouth anatomy (https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/largemouth-bass/) and Florida Fish and Wildlife Conservation Commission (https://myfwc.com/wildlifehabitats/profiles/freshwater/largemouth-bass/). Retain the posterior jaw hinge, pronounced dorsal notch and robust trophy proportions. These are artistic estimates, not measured trophy dimensions.
- Original exposed posterior scale edges replace closed circular stamps on both bass and all scaled detailed species; cycloid carp/trout omit fine ctenoid ridges, and channel catfish remain scaleless. Preserve derivative bump on the split bass rig. Weld duplicated non-bass dorsal UV seam normals and recompute breathing-pose normals.
- Stage V jaw normals follow jaw rotation; paired fin tips flex without translating the root. Mobile compact silhouettes have species-specific caudal fork depths, broader catfish muzzles and carp bodies; carp no longer inherit the bass flank stripe. Instanced shad/shiner geometry stays static.
- Exact local render inspection: all seven named actor assets in side and front-quarter views (offline EGL, neutral light). Distinct profiles and pattern improvements are visible, but the images remain procedural 3D models rather than photoreal specimens. Both browser engines and live in-water captures must pass before publication; physical iPhone inspection remains distinct.
