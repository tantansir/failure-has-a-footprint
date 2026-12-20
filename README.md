# Failure Has a Footprint

**Rethinking Sidewalk Robot Failure in Public Space**

**Kaizhen Tan<sup>1,2</sup>, Tim Guangyu Wu<sup>1,2</sup>, Diyu Zheng<sup>1,2,3</sup>, ChengHe Guan<sup>2,4</sup>**

<sup>1</sup>Robert F. Wagner Graduate School of Public Service, New York University ·
<sup>2</sup>Shanghai Key Laboratory of Urban Design and Urban Science, NYU Shanghai ·
<sup>3</sup>College of Mathematics and Physics, Wenzhou University ·
<sup>4</sup>Division of Arts and Sciences, NYU Shanghai

Full paper at the 2027 ACM/IEEE International Conference on Human-Robot Interaction (HRI '27), Santa Clara, CA, USA.

[Project page](https://tantansir.github.io/failure-has-a-footprint/) · [Video (3 min)](https://tantansir.github.io/failure-has-a-footprint/#video) · DOI 10.1145/3833868.3874466

<a href="https://tantansir.github.io/failure-has-a-footprint/#video"><img src="assets/video/poster.jpg" width="100%" alt="Opening of the video summary: the title beside an isometric street corner where a delivery robot has stopped on a curb ramp and a wheelchair user waits in the roadway."></a>

The image links to the three-minute video summary on the project page. The DOI becomes active when the proceedings are published.

## Overview

A sidewalk robot that fails keeps occupying the sidewalk until it moves again or someone removes it. Prior HRI research has examined how robots communicate failure, seek help, and recover. This paper studies where a failed robot comes to rest, what access remains around it, and how that access is restored.

The paper defines the terminal footprint of a failed robot, which is the ground area it occupies where it comes to rest, and evaluates it with two geometric criteria. The robot must leave at least 1.22 m of clear width for pedestrians, and it must not cover an access feature such as a curb ramp, a tactile warning surface, the apron of a building entrance, or a bus boarding area. How a failure affects pedestrian access then depends on three capacities: robotic residual mobility, urban spatial affordance, and institutional restoration capability. Each capacity is examined in one study.

<img src="assets/img/teaser.png" width="100%" alt="Figure 1 of the paper: a two by two grid of the same sidewalk with a stopped robot. The position that leaves sufficient clear width and stays off the curb ramp meets both criteria. The other three show a feature conflict, a width conflict, and both conflicts.">

Figure 1 of the paper. A stopped robot must leave sufficient clear width while keeping access features such as curb ramps and tactile warning surfaces unobstructed.

## Main findings

| Study | Material | Result |
| --- | --- | --- |
| 1. Robotic residual mobility | 10,000 simulated failures in 400 sidewalk corridors, under six stopping policies | Stopping in place leaves less than 1.22 m of clear width in 65.2% of failures. With 2 m of movement, an access-aware policy lowers this share to 23.8%. Maximizing clear width leaves similar clearance, but it ends on an access feature in 16.8% of stops, compared with 0.6% for the access-aware policy. |
| 2. Urban spatial affordance | 456,286 New York sidewalk segments covering 17,136 km | 28.0% of the sidewalk length lies on segments with no width-compliant stopping position. From these segments, the median distance to a qualifying segment is 29 to 52 m, which is beyond the range of local repositioning. |
| 3. Institutional restoration capability | Rules of five US jurisdictions and 79,303 New York 311 reports on other sidewalk obstructions | Two recent city measures set 30-minute limits on idling or malfunction response. Of all reports, 8.8% record a removal. Among these, the median time from report to closure is 1.8 days for e-scooters, 1.9 days for other obstructions, and 6.0 days for bicycles. |

The results point to three questions that designers, operators, and permit offices can ask before a robot is deployed:

1. Does the stopping objective account for the people who need to pass?
2. Where along the route can a robot stop while preserving pedestrian access?
3. Who restores access when the robot cannot, and how is it documented?

## Project page

The [project page](https://tantansir.github.io/failure-has-a-footprint/) presents the paper in an interactive form:

- An isometric sidewalk in which the robot can be dragged and turned. The page reports the residual clear width and evaluates the two criteria for each position.
- Charts for the three studies, each with a table of the underlying values.
- The three-minute video summary with narration and captions.

## Repository contents

This repository holds the project page. The page is plain HTML, CSS, and JavaScript without a build step, and GitHub Pages serves it from the root of the `main` branch. To view it locally, open `index.html` in a browser.

| Path | Content |
| --- | --- |
| `index.html` | The page |
| `assets/css/style.css` | Styles |
| `assets/js/app.js` | Interactive figure and charts |
| `assets/js/data.js` | Numbers shown on the page, computed from the stored results of the paper |
| `assets/video/` | Video summary (MP4, 1080p) and its poster frame |
| `assets/img/teaser.png` | Figure 1 of the paper |
| `assets/fonts/` | Inter and Newsreader, both under the SIL Open Font License |

The simulation and analysis code of the paper is not part of this repository.

## Citation

```bibtex
@inproceedings{tan2027failure,
  author    = {Tan, Kaizhen and Wu, Tim Guangyu and Zheng, Diyu and Guan, ChengHe},
  title     = {Failure Has a Footprint: Rethinking Sidewalk Robot Failure in Public Space},
  booktitle = {Proceedings of the 2027 ACM/IEEE International Conference on
               Human-Robot Interaction},
  series    = {HRI '27},
  year      = {2027},
  location  = {Santa Clara, CA, USA},
  publisher = {ACM},
  address   = {New York, NY, USA},
  doi       = {10.1145/3833868.3874466}
}
```
