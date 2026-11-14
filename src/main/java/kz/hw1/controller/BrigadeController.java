package kz.hw1.controller;

import jakarta.validation.Valid;
import java.util.List;
import kz.hw1.dto.BrigadeRequest;
import kz.hw1.entity.Brigade;
import kz.hw1.entity.FireCall;
import kz.hw1.repository.BrigadeRepository;
import kz.hw1.repository.FireCallRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/brigades")
@RequiredArgsConstructor
public class BrigadeController {

  private final BrigadeRepository brigades;
  private final FireCallRepository calls;

  @GetMapping("/{id}")
  public Brigade get(@PathVariable long id) {
    return brigades.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "brigade " + id + " not found"));
  }

  @PutMapping("/{id}")
  public Brigade update(@PathVariable long id, @Valid @RequestBody BrigadeRequest request) {
    var brigade = get(id);
    brigade.setName(request.name());
    brigade.setCrewSize(request.crewSize());
    return brigades.save(brigade);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable long id) {
    brigades.delete(get(id));
  }

  @GetMapping("/{id}/calls")
  public List<FireCall> calls(@PathVariable long id) {
    get(id);
    return calls.findByBrigadeIdOrderById(id);
  }

}
