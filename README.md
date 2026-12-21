<h1 align="center">Failure Has a Footprint</h1>

<p align="center"><b>Rethinking Sidewalk Robot Failure in Public Space</b></p>

<p align="center">
  Kaizhen Tan<sup>1,2</sup> &nbsp;·&nbsp;
  Tim Guangyu Wu<sup>1,2</sup> &nbsp;·&nbsp;
  Diyu Zheng<sup>1,2,3</sup> &nbsp;·&nbsp;
  ChengHe Guan<sup>2,4</sup>
</p>

<p align="center">
  <sup>1</sup>Robert F. Wagner Graduate School of Public Service, New York University<br>
  <sup>2</sup>Shanghai Key Laboratory of Urban Design and Urban Science, NYU Shanghai<br>
  <sup>3</sup>College of Mathematics and Physics, Wenzhou University<br>
  <sup>4</sup>Division of Arts and Sciences, NYU Shanghai
</p>

<p align="center">
  Full paper at HRI 2027, the ACM/IEEE International Conference on Human-Robot Interaction, Santa Clara, CA, USA
</p>

<p align="center">
  <a href="https://tantansir.github.io/failure-has-a-footprint/"><img src="assets/img/btn-page.svg" height="36" alt="Project page"></a>
  &nbsp;
  <a href="https://arxiv.org/abs/2612.29962"><img src="assets/img/btn-arxiv.svg" height="36" alt="Paper on arXiv"></a>
  &nbsp;
  <a href="https://tantansir.github.io/failure-has-a-footprint/#video"><img src="assets/img/btn-video.svg" height="36" alt="Watch the video"></a>
  &nbsp;
  <a href="#results"><img src="assets/img/btn-results.svg" height="36" alt="Results"></a>
  &nbsp;
  <a href="#citation"><img src="assets/img/btn-cite.svg" height="36" alt="Citation"></a>
</p>

<p align="center">
  <a href="https://tantansir.github.io/failure-has-a-footprint/#video"><img src="assets/img/preview.webp" width="100%" alt="Animated preview of the video summary. A delivery robot has stopped on a curb ramp beside a wheelchair user. The following shots show the two criteria for a stopping position, the simulated failures of Study 1, the New York sidewalk audit of Study 2, and the report closure times of Study 3."></a>
</p>

<p align="center">
  Preview of the three-minute video summary, shown faster than the original and without sound.<br>
  Select the image to watch the video with narration and captions on the project page.
</p>

## Overview

A sidewalk robot that fails keeps occupying the sidewalk until it moves again or someone removes it. Prior HRI research has examined how robots communicate failure, seek help, and recover. This paper studies where a failed robot comes to rest, what access remains around it, and how that access is restored.

The paper defines the terminal footprint of a failed robot, which is the ground area it occupies where it comes to rest, and evaluates it with two geometric criteria. The robot must leave at least 1.22 m of clear width for pedestrians, and it must not cover an access feature such as a curb ramp, a tactile warning surface, the apron of a building entrance, or a bus boarding area. How a failure affects pedestrian access then depends on three capacities: robotic residual mobility, urban spatial affordance, and institutional restoration capability. Each capacity is examined in one study.

<p align="center">
  <img src="assets/img/teaser.png" width="92%" alt="Figure 1 of the paper: a two by two grid of the same sidewalk with a stopped robot. The position that leaves sufficient clear width and stays off the curb ramp meets both criteria. The other three show a feature conflict, a width conflict, and both conflicts.">
</p>

<p align="center">
  <b>Figure 1 of the paper.</b> A stopped robot must leave sufficient clear width while keeping access features such as curb ramps and tactile warning surfaces unobstructed.
</p>

## Results

The figures in this section are Figures 2 to 4 of the paper. The values plotted in them are available as tables in [`results/`](results/).

### Study 1: Robotic residual mobility

Study 1 simulates 10,000 failures in 400 sidewalk corridors and compares six stopping policies under repositioning budgets of 0 to 5 m.

- A robot that stops in place leaves less than 1.22 m of clear width in 65.2% of failures.
- With 2 m of movement, an access-aware policy lowers this share to 23.8%.
- Maximizing clear width leaves similar clearance, but it ends on an access feature in 16.8% of stops, compared with 0.6% for the access-aware policy.
- With 2 m of movement, a compliant pose is reachable in 75.9% of failures. In 14.3% it exists on the block but out of reach, and in 9.8% the block has none.

<p align="center">
  <img src="assets/img/study1.png" width="100%" alt="Figure 2 of the paper, three panels. The first shows the share of failures leaving less than 1.22 m against the repositioning budget for six policies: stop in place stays at 65 percent, and maximize width and access-aware fall to 23 and 24 percent at 2 m and to 17 percent at 5 m. The second shows box plots of residual clear width at 2 m with the shares of feature conflicts and of failures meeting both criteria, which are 0.6 and 75.9 percent for access-aware. The third shows stacked bars of robot-resolvable, reach-limited and street-limited failures by budget.">
</p>

<p align="center">
  <b>Figure 2 of the paper.</b> (a) Share of failures leaving less than 1.22 m of clear width, by repositioning budget. (b) Residual clear width with 2 m of movement, and the shares of failures with a feature conflict and meeting both criteria. (c) Failures by limiting capacity.
</p>

### Study 2: Urban spatial affordance

Study 2 audits 456,286 New York sidewalk segments covering 17,136 km, for a robot 0.60 m wide and a clear-width threshold of 1.22 m.

- 28.0% of the sidewalk length (4,804 km) lies on segments with no width-compliant stopping position.
- The share rises from 4.9% on streets of the highest pedestrian-demand grade to 34.0% on those of the lowest.
- From segments without a position, the median distance to a qualifying segment is 29 to 52 m, which is beyond the range of local repositioning.
- Under a width-only screen, the share is 17.5% in New York, 41.9% in Seattle, and 78.6% in Nashville.

<p align="center">
  <img src="assets/img/study2.png" width="100%" alt="Figure 3 of the paper, three panels. The first is a map of New York in cells of about 400 m, colored by the share of sidewalk length on segments with no width-compliant position; Manhattan is mostly low and Staten Island mostly high. The second lists the share by demand grade, from 5 percent for the highest grade to 34 percent for the lowest, by area, and for New York, Seattle and Nashville under a width-only screen. The third shows position coverage declining with robot width for four clear-width thresholds.">
</p>

<p align="center">
  <b>Figure 3 of the paper.</b> (a) Share of New York sidewalk length on segments with no width-compliant position, in cells of about 400 m. (b) The same share by demand grade and area. The gray rows use a width-only screen. (c) Position coverage in New York by robot width and clear-width threshold.
</p>

### Study 3: Institutional restoration capability

Study 3 reviews the rules that five US jurisdictions apply to sidewalk robots and analyzes 79,303 New York 311 reports on other sidewalk obstructions, filed between January 2023 and July 2026.

- Two recent city measures set 30-minute limits on idling or malfunction response.
- Of all reports, 8.8% record a removal.
- Among these, the median time from report to closure is 1.8 days for e-scooters, 1.9 days for other obstructions, and 6.0 days for bicycles.
- None of the 613 e-scooter reports that record a removal was closed within 30 minutes.

<p align="center">
  <img src="assets/img/study3.png" width="100%" alt="Figure 4 of the paper, two panels. The first shows cumulative curves of report-to-closure times on a logarithmic time axis: e-scooter reports reach one half at 1.8 days, other obstructions at 1.9 days and bicycles at 6.0 days, and a dashed line at 30 minutes lies to the left of all three curves. The second shows stacked bars of recorded outcomes: removal is recorded for 35.3 percent of e-scooter, 12.2 percent of bicycle and 7.7 percent of other obstruction reports.">
</p>

<p align="center">
  <b>Figure 4 of the paper.</b> (a) Cumulative distribution of report-to-closure times among New York 311 reports recorded as removed. The dashed line marks the 30-minute limits of Miami Beach and Glendale. (b) Recorded outcomes for all reports by obstruction type.
</p>

## Three questions before deployment

The results point to three questions that designers, operators, and permit offices can ask before a robot is deployed.

1. Does the stopping objective account for the people who need to pass?
2. Where along the route can a robot stop while preserving pedestrian access?
3. Who restores access when the robot cannot, and how is it documented?

## Result files

The folder [`results/`](results/) holds the values behind the figures as CSV files, rounded as in the paper. GitHub displays each file as a table.

| File | Content | In the paper |
| --- | --- | --- |
| [`summary.csv`](results/summary.csv) | Numbers that the text quotes for the three studies | Text |
| [`study1_width_conflicts_by_budget.csv`](results/study1_width_conflicts_by_budget.csv) | Share of failures leaving less than 1.22 m and less than 0.915 m of clear width, by policy and repositioning budget | Figure&nbsp;2a |
| [`study1_policies_at_2_m.csv`](results/study1_policies_at_2_m.csv) | Residual clear width (5th percentile, quartiles, 95th percentile), feature conflicts, and failures meeting both criteria, by policy | Figure&nbsp;2b |
| [`study1_limiting_capacity.csv`](results/study1_limiting_capacity.csv) | Robot-resolvable, reach-limited, and street-limited failures by repositioning budget | Figure&nbsp;2c |
| [`study2_map_cells.csv`](results/study2_map_cells.csv) | Share of sidewalk length on segments with no width-compliant position, for 3,832 map cells | Figure&nbsp;3a |
| [`study2_share_without_position.csv`](results/study2_share_without_position.csv) | The same share by pedestrian-demand grade, by area, and by city under the width-only screen | Figure&nbsp;3b |
| [`study2_coverage_by_robot_width.csv`](results/study2_coverage_by_robot_width.csv) | Position coverage for robot widths of 20 to 120 cm under four clear-width thresholds | Figure&nbsp;3c |
| [`study3_closure_times.csv`](results/study3_closure_times.csv) | Report-to-closure times of reports recorded as removed, as 241 quantiles per report type | Figure&nbsp;4a |
| [`study3_modeled_delay.csv`](results/study3_modeled_delay.csv) | Median simulated added pedestrian delay under six hypothetical dwell times | Figure&nbsp;4a |
| [`study3_outcomes.csv`](results/study3_outcomes.csv) | Number of reports, recorded outcomes, and median closure time by report type | Figure&nbsp;4b |

The tables are computed from public municipal records, which the paper cites.

## Repository contents

This repository holds the project page, the video summary, and the result files. The simulation and analysis code will be released when the paper is published.

| Path | Content |
| --- | --- |
| `index.html` | The project page. It is plain HTML, CSS, and JavaScript without a build step, and GitHub Pages serves it from the root of the `main` branch. |
| `assets/` | Styles, scripts, fonts, figures, and the video summary used by the page and by this file |
| `results/` | The result files listed above |

The [project page](https://tantansir.github.io/failure-has-a-footprint/) presents the paper in an interactive form. In its isometric sidewalk, the robot can be dragged and turned, and the page reports the residual clear width and evaluates the two criteria for each position. The charts of the three studies are drawn from the same values as the result files.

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

The DOI becomes active when the proceedings are published.
