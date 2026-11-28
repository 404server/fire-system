package kz.hw1.service;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import kz.hw1.dto.CreateCallRequest;
import kz.hw1.dto.UpdateCallRequest;
import kz.hw1.entity.Brigade;
import kz.hw1.entity.CallStatus;
import kz.hw1.entity.FireCall;
import kz.hw1.repository.BrigadeRepository;
import kz.hw1.repository.FireCallRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class FireCallService {

  private final FireCallRepository repository;
  private final BrigadeRepository brigades;

  public FireCall create(CreateCallRequest request) {
    var call = new FireCall();
    call.setAddress(request.address());
    call.setCallerPhone(request.callerPhone());
    call.setDescription(request.description());
    return repository.save(call);
  }

  public List<FireCall> list(CallStatus status) {
    return status == null ? repository.findAll(Sort.by("id")) : repository.findByStatusOrderById(status);
  }

  public FireCall get(long id) {
    return repository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "call " + id + " not found"));
  }

  public FireCall update(long id, UpdateCallRequest request) {
    var call = get(id);
    call.setAddress(request.address());
    call.setCallerPhone(request.callerPhone());
    call.setDescription(request.description());
    call.setStatus(request.status() == null ? call.getStatus() : request.status());
    call.setBrigades(findBrigades(request.brigadeIds() == null ? Set.of() : request.brigadeIds()));
    return repository.save(call);
  }

  public FireCall updateStatus(long id, CallStatus status) {
    var call = get(id);
    call.setStatus(status);
    return repository.save(call);
  }

  public void delete(long id) {
    repository.delete(get(id));
  }

  private Set<Brigade> findBrigades(Set<Long> ids) {
    var found = brigades.findAllById(ids);
    var missing = new HashSet<>(ids);
    found.forEach(b -> missing.remove(b.getId()));
    if (!missing.isEmpty()) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "brigades " + missing + " not found");
    }
    return new HashSet<>(found);
  }

}
