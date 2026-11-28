package kz.hw1.controller;

import jakarta.validation.Valid;
import java.util.List;
import kz.hw1.dto.StationRequest;
import kz.hw1.entity.Brigade;
import kz.hw1.entity.Station;
import kz.hw1.repository.BrigadeRepository;
import kz.hw1.repository.StationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/stations")
@RequiredArgsConstructor
public class StationController {

  private final StationRepository stations;
  private final BrigadeRepository brigades;

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @PreAuthorize("hasAuthority('STATION_WRITE')")
  public Station create(@Valid @RequestBody StationRequest request) {
    return save(new Station(), request);
  }

  @GetMapping
  public List<Station> list() {
    return stations.findAll(Sort.by("id"));
  }

  @GetMapping("/{id}")
  public Station get(@PathVariable long id) {
    return stations.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "station " + id + " not found"));
  }

  @PutMapping("/{id}")
  @PreAuthorize("hasAuthority('STATION_WRITE')")
  public Station update(@PathVariable long id, @Valid @RequestBody StationRequest request) {
    return save(get(id), request);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  @PreAuthorize("hasAuthority('STATION_WRITE')")
  public void delete(@PathVariable long id) {
    stations.delete(get(id));
  }

  @GetMapping("/{id}/brigades")
  public List<Brigade> brigades(@PathVariable long id) {
    get(id);
    return brigades.findByStationIdOrderById(id);
  }

  private Station save(Station station, StationRequest request) {
    station.setName(request.name());
    station.setAddress(request.address());
    return stations.save(station);
  }

}
