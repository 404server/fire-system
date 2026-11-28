package kz.hw1.controller;

import jakarta.validation.Valid;
import java.util.List;
import kz.hw1.dto.BrigadeRequest;
import kz.hw1.entity.Brigade;
import kz.hw1.entity.FireCall;
import kz.hw1.repository.BrigadeRepository;
import kz.hw1.repository.FireCallRepository;
import kz.hw1.repository.StationRepository;
import kz.hw1.repository.TruckRepository;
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
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequiredArgsConstructor
public class BrigadeController {

  private final BrigadeRepository brigades;
  private final FireCallRepository calls;
  private final TruckRepository trucks;
  private final StationRepository stations;

  @PostMapping("/api/stations/{stationId}/brigades")
  @ResponseStatus(HttpStatus.CREATED)
  @PreAuthorize("hasAuthority('BRIGADE_WRITE')")
  public Brigade create(@PathVariable long stationId, @Valid @RequestBody BrigadeRequest request) {
    var brigade = new Brigade();
    brigade.setStation(stations.findById(stationId)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "station " + stationId + " not found")));
    return save(brigade, request);
  }

  @GetMapping("/api/brigades")
  public List<Brigade> list() {
    return brigades.findAll(Sort.by("id"));
  }

  @GetMapping("/api/brigades/{id}")
  public Brigade get(@PathVariable long id) {
    return brigades.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "brigade " + id + " not found"));
  }

  @PutMapping("/api/brigades/{id}")
  @PreAuthorize("hasAuthority('BRIGADE_WRITE')")
  public Brigade update(@PathVariable long id, @Valid @RequestBody BrigadeRequest request) {
    return save(get(id), request);
  }

  @DeleteMapping("/api/brigades/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  @PreAuthorize("hasAuthority('BRIGADE_WRITE')")
  public void delete(@PathVariable long id) {
    brigades.delete(get(id));
  }

  @GetMapping("/api/brigades/{id}/calls")
  public List<FireCall> calls(@PathVariable long id) {
    get(id);
    return calls.findByBrigadesIdOrderById(id);
  }

  private Brigade save(Brigade brigade, BrigadeRequest request) {
    brigade.setName(request.name());
    brigade.setCrewSize(request.crewSize());
    brigade.setTruck(request.truckId() == null ? null : trucks.findById(request.truckId())
        .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND, "truck " + request.truckId() + " not found")));
    return brigades.save(brigade);
  }

}
