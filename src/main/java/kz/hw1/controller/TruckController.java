package kz.hw1.controller;

import jakarta.validation.Valid;
import java.util.List;
import kz.hw1.dto.TruckRequest;
import kz.hw1.entity.Truck;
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
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/trucks")
@RequiredArgsConstructor
public class TruckController {

  private final TruckRepository trucks;

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @PreAuthorize("hasAuthority('TRUCK_WRITE')")
  public Truck create(@Valid @RequestBody TruckRequest request) {
    return save(new Truck(), request);
  }

  @GetMapping
  public List<Truck> list() {
    return trucks.findAll(Sort.by("id"));
  }

  @GetMapping("/{id}")
  public Truck get(@PathVariable long id) {
    return trucks.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "truck " + id + " not found"));
  }

  @PutMapping("/{id}")
  @PreAuthorize("hasAuthority('TRUCK_WRITE')")
  public Truck update(@PathVariable long id, @Valid @RequestBody TruckRequest request) {
    return save(get(id), request);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  @PreAuthorize("hasAuthority('TRUCK_WRITE')")
  public void delete(@PathVariable long id) {
    trucks.delete(get(id));
  }

  private Truck save(Truck truck, TruckRequest request) {
    truck.setPlateNumber(request.plateNumber());
    truck.setModel(request.model());
    truck.setWaterCapacity(request.waterCapacity());
    return trucks.save(truck);
  }

}
